
from pathlib import Path
import math

import pandas as pd
from pymatgen.io.cif import CifParser
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


# --------------------------------------------------
# 1. APPLICATION SETUP
# --------------------------------------------------

app = FastAPI(
    title="Project Genome API",
    description="Solid-state electrolyte material discovery",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# 2. LOAD OBELiX DATASET
# --------------------------------------------------

DATA_PATH = Path(__file__).parent / "data" / "all.xlsx"

if not DATA_PATH.exists():
    raise FileNotFoundError(f"Dataset not found: {DATA_PATH}")

df = pd.read_excel(DATA_PATH)

REQUIRED_COLUMNS = [
    "ID",
    "Reduced Composition",
    "Ionic conductivity (S cm-1)",
    "Family",
    "Space group",
    "Space group #",
    "DOI",
]

missing_columns = [
    column for column in REQUIRED_COLUMNS
    if column not in df.columns
]

if missing_columns:
    raise ValueError(
        f"Dataset is missing columns: {missing_columns}"
    )


# --------------------------------------------------
# 3. HELPER FUNCTIONS
# --------------------------------------------------

def clean_value(value):
    """Convert pandas values into JSON-safe Python values."""

    if pd.isna(value):
        return None

    if hasattr(value, "item"):
        value = value.item()

    if isinstance(value, float) and not math.isfinite(value):
        return None

    return value


def parse_conductivity(value):
    """
    Return conductivity and evidence status.

    Censored values such as <1E-10 are not treated
    as exact numeric measurements.
    """

    if pd.isna(value):
        return None, "missing"

    raw = str(value).strip()

    if raw.startswith("<"):
        return None, "censored"

    try:
        number = float(raw)

        if not math.isfinite(number) or number < 0:
            return None, "invalid"

        return number, "numeric"

    except (ValueError, TypeError):
        return None, "invalid"



def material_to_dict(row):
    """Convert one dataset row into an API response."""

    raw_conductivity = row["Ionic conductivity (S cm-1)"]

    conductivity, status = parse_conductivity(raw_conductivity)

    # Check availability of supporting evidence
    evidence_fields = {
        "conductivity": conductivity is not None,
        "composition": pd.notna(row["Reduced Composition"]),
        "space_group": pd.notna(row["Space group"]),
        "space_group_number": pd.notna(row["Space group #"]),
        "lattice_parameters": all(
            pd.notna(row[column])
            for column in ["a", "b", "c", "alpha", "beta", "gamma"]
        ),
        "research_doi": pd.notna(row["DOI"]),
    }

    available_evidence = sum(evidence_fields.values())
    total_evidence = len(evidence_fields)

    evidence_completeness = round(
        (available_evidence / total_evidence) * 100
    )

    return {
        "id": str(row["ID"]),
        "composition": clean_value(row["Reduced Composition"]),
        "true_composition": clean_value(row["True Composition"]),
        "conductivity": conductivity,
        "conductivity_raw": clean_value(raw_conductivity),
        "conductivity_status": status,
        "unit": "S cm-1",
        "family": clean_value(row["Family"]),
        "space_group": (
            str(row["Space group"]).strip()
            if pd.notna(row["Space group"])
            else None
        ),
        "space_group_number": clean_value(row["Space group #"]),
        "doi": clean_value(row["DOI"]),
        "a": clean_value(row["a"]),
        "b": clean_value(row["b"]),
        "c": clean_value(row["c"]),
        "alpha": clean_value(row["alpha"]),
        "beta": clean_value(row["beta"]),
        "gamma": clean_value(row["gamma"]),
        "evidence_type": "Experimental",

        # Evidence completeness information
        "evidence_completeness": evidence_completeness,
        "available_evidence_fields": available_evidence,
        "total_evidence_fields": total_evidence,
        "evidence_fields": evidence_fields,
    }

@app.get("/api/evidence/stats")
def get_evidence_stats():
    records = [
        material_to_dict(row)
        for _, row in df.iterrows()
    ]

    complete = sum(
        r["evidence_completeness"] == 100
        for r in records
    )

    field_coverage = {
        field: sum(
            r["evidence_fields"][field]
            for r in records
        )
        for field in records[0]["evidence_fields"]
    } if records else {}

    return {
        "total_records": len(records),
        "average_evidence_completeness": round(
            sum(r["evidence_completeness"] for r in records)
            / len(records)
        ) if records else 0,
        "complete_records": complete,
        "incomplete_records": len(records) - complete,
        "field_coverage": field_coverage,
    }

# --------------------------------------------------
# 4. REQUEST MODEL
# --------------------------------------------------

class DiscoveryRequest(BaseModel):
    target_conductivity: float = Field(gt=0)
    family: str = "Any family"
    space_group: str = "Any space group"
    limit: int = Field(default=20, ge=1, le=100)


# --------------------------------------------------
# 5. HOME AND HEALTH ENDPOINTS
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to Project Genome API"
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "dataset": "OBELiX",
        "total_records": len(df),
    }


# --------------------------------------------------
# 6. GET AVAILABLE MATERIAL FAMILIES
# --------------------------------------------------

@app.get("/api/families")
def get_families():

    families = sorted(
        df["Family"]
        .dropna()
        .astype(str)
        .unique()
        .tolist()
    )

    return {
        "total_families": len(families),
        "families": families,
    }

@app.get("/api/space-groups")
def get_space_groups():

    space_groups = sorted(
        df["Space group"]
        .dropna()
        .astype(str)
        .str.strip()
        .unique()
        .tolist()
    )

    return {
        "total_space_groups": len(space_groups),
        "space_groups": space_groups,
    }

# --------------------------------------------------
# DATASET OVERVIEW AND QUALITY STATISTICS
# --------------------------------------------------

@app.get("/api/dataset/stats")
def get_dataset_stats():

    conductivity_status_counts = {
        "numeric": 0,
        "censored": 0,
        "missing": 0,
        "invalid": 0,
    }

    for value in df["Ionic conductivity (S cm-1)"]:
        _, status = parse_conductivity(value)
        conductivity_status_counts[status] += 1

    family_distribution = (
        df["Family"]
        .dropna()
        .astype(str)
        .value_counts()
        .to_dict()
    )

    doi_count = int(df["DOI"].notna().sum())

    structure_count = int(
        df["Space group"].notna().sum()
    )

    return {
        "total_records": len(df),
        "total_families": int(df["Family"].nunique()),
        "conductivity_status": conductivity_status_counts,
        "family_distribution": [
            {"family": family, "count": count}
            for family, count in family_distribution.items()
        ],
        "records_with_doi": doi_count,
        "records_with_space_group": structure_count,
        "dataset_name": "OBELiX",
    }



# --------------------------------------------------
# 7. BROWSE AND SEARCH MATERIALS
# --------------------------------------------------

@app.get("/api/materials")
def get_materials(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    q: str = Query(default=""),
    family: str = Query(default="Any family"),
    conductivity_status: str = Query(default="all"),
):

    filtered_df = df.copy()

    # Filter by material composition, ID, family,
    # DOI, or space group.
    if q.strip():
        search_text = q.strip().lower()

        searchable_columns = [
            "ID",
            "Reduced Composition",
            "True Composition",
            "Family",
            "DOI",
            "Space group",
        ]

        search_mask = pd.Series(
            False,
            index=filtered_df.index,
        )

        for column in searchable_columns:
            if column in filtered_df.columns:
                search_mask |= (
                    filtered_df[column]
                    .fillna("")
                    .astype(str)
                    .str.lower()
                    .str.contains(search_text, regex=False)
                )

        filtered_df = filtered_df[search_mask]

    # Filter by material family.
    if family != "Any family":
        filtered_df = filtered_df[
            filtered_df["Family"].astype(str) == family
        ]

    # Filter by conductivity data status.
    if conductivity_status != "all":
        statuses = filtered_df[
            "Ionic conductivity (S cm-1)"
        ].apply(lambda value: parse_conductivity(value)[1])

        filtered_df = filtered_df[
            statuses == conductivity_status
        ]

    total_filtered = len(filtered_df)

    page_df = filtered_df.iloc[skip:skip + limit]

    records = [
        material_to_dict(row)
        for _, row in page_df.iterrows()
    ]

    return {
        "dataset_total_records": len(df),
        "total_records": total_filtered,
        "returned_records": len(records),
        "materials": records,
    }


# --------------------------------------------------
# 8. MATERIAL DISCOVERY AND RANKING
# --------------------------------------------------


@app.post("/api/materials/search")
def search_materials(request: DiscoveryRequest):

    if not math.isfinite(request.target_conductivity):
        raise HTTPException(
            status_code=422,
            detail="Target conductivity must be finite."
        )

    candidates = []
    censored_count = 0
    missing_count = 0

    for _, row in df.iterrows():

        # Filter by material family
        family = row["Family"]

        if (
            request.family != "Any family"
            and (
                pd.isna(family)
                or str(family) != request.family
            )
        ):
            continue

        # Filter by crystal space group
        space_group = row["Space group"]

        if request.space_group != "Any space group":
            if (
                pd.isna(space_group)
                or str(space_group).strip() != request.space_group.strip()
            ):
                continue

        # Parse recorded conductivity
        conductivity, status = parse_conductivity(
            row["Ionic conductivity (S cm-1)"]
        )

        if status == "censored":
            censored_count += 1
            continue

        if status == "missing":
            missing_count += 1
            continue

        if conductivity is None:
            continue

        # Keep materials meeting the target
        if conductivity >= request.target_conductivity:

            material = material_to_dict(row)

            # Explain the comparison with the user's target
            ratio = conductivity / request.target_conductivity

            percentage_above = (
                (conductivity - request.target_conductivity)
                / request.target_conductivity
            ) * 100

            material["target_comparison"] = (
                "meets_or_exceeds_target"
            )

            material["target_ratio"] = round(ratio, 3)

            material["percentage_above_target"] = round(
                percentage_above, 2
            )

            candidates.append(material)

    # Rank by recorded conductivity, highest first
    candidates.sort(
        key=lambda material: material["conductivity"],
        reverse=True
    )

    return {
        "target_conductivity": request.target_conductivity,
        "unit": "S cm-1",
        "total_dataset_records": len(df),
        "matched_count": len(candidates),
        "censored_excluded_count": censored_count,
        "missing_excluded_count": missing_count,
        "ranking_method": "Recorded conductivity, descending",
        "results": candidates[:request.limit]
    }


# --------------------------------------------------
# 9. MATERIAL DNA DETAILS
# --------------------------------------------------

@app.get("/api/materials/{material_id}")
def get_material_details(material_id: str):

    matching_rows = df[
        df["ID"].astype(str) == material_id
    ]

    if matching_rows.empty:
        raise HTTPException(
            status_code=404,
            detail="Material not found."
        )

    material = material_to_dict(
        matching_rows.iloc[0]
    )

    return {
        "material_dna": material
    }

# --------------------------------------------------
# 10. ATOMIC CRYSTAL STRUCTURE FROM CIF
# --------------------------------------------------

CIF_DIR = Path(__file__).parent / "data" / "cifs"


@app.get("/api/materials/{material_id}/structure")
def get_material_structure(material_id: str):

    # Check whether this material exists in our dataset
    matching_rows = df[
        df["ID"].astype(str) == material_id
    ]

    if matching_rows.empty:
        raise HTTPException(
            status_code=404,
            detail="Material not found."
        )

    # Find its CIF file
    cif_path = CIF_DIR / f"{material_id}.cif"

    if not cif_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="CIF structure is not available for this material."
        )

    try:
        parser = CifParser(str(cif_path))
        structures = parser.parse_structures(primitive=False)

        if not structures:
            raise ValueError("No crystal structure found.")

        structure = structures[0]

        # Extract atomic positions
        atoms = [
            {
                "element": str(site.specie),
                "x": float(site.frac_coords[0]),
                "y": float(site.frac_coords[1]),
                "z": float(site.frac_coords[2]),
            }
            for site in structure.sites
        ]

        # Return the structure information
        return {
            "material_id": material_id,
            "formula": structure.composition.reduced_formula,
            "number_of_atoms": len(atoms),
            "lattice": {
                "a": float(structure.lattice.a),
                "b": float(structure.lattice.b),
                "c": float(structure.lattice.c),
                "alpha": float(structure.lattice.alpha),
                "beta": float(structure.lattice.beta),
                "gamma": float(structure.lattice.gamma),
            },
            "atoms": atoms,
        }

    except Exception as error:
        raise HTTPException(
            status_code=422,
            detail=f"Could not parse CIF structure: {str(error)}"
        )