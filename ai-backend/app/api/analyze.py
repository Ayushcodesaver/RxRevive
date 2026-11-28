"""Analysis endpoint: the Traditional NLP (TF-IDF) engine."""

import time

from fastapi import APIRouter, Depends, HTTPException

from ..core.logging import get_logger
from ..core.security import Identity, verify_identity
from ..schemas.common import Envelope
from ..schemas.datasets import DatasetValidateResponse  # noqa: F401
from ..services.analysis_service import run_analysis

logger = get_logger(__name__)
router = APIRouter(prefix="/analyze", tags=["analyze"])


@router.post("/traditional")
def analyze_traditional_route(body: dict, identity: Identity = Depends(verify_identity)) -> Envelope:
    started = time.perf_counter()
    try:
        payload = run_analysis(body.get("resume_text") or "", body.get("job_description") or "")
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return Envelope(success=True, data=payload, metadata={
        "processing_time_ms": round((time.perf_counter() - started) * 1000),
        "identity_method": identity.method,
    })
