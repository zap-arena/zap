from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import or_
from sqlalchemy.orm import Session

import models
from database import get_db
from deps import get_current_user, get_optional_user

router = APIRouter(tags=["design-scenarios"])


class DesignScenarioCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=160)
    summary: str = Field(default="", max_length=1000)
    isPublic: bool = Field(default=True)
    config: dict[str, Any] = Field(default_factory=dict)


class DesignScenarioUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=160)
    summary: Optional[str] = Field(default=None, max_length=1000)
    isPublic: Optional[bool] = Field(default=None)
    config: Optional[dict[str, Any]] = Field(default=None)


def _serialize_scenario(
    row: models.DesignScenario, current_user: Optional[models.User]
) -> dict[str, Any]:
    return {
        "id": row.id,
        "title": row.title,
        "summary": row.summary,
        "isPublic": bool(row.is_public),
        "creatorId": row.creator_id,
        "creatorName": row.creator_name,
        "isOwner": bool(current_user and row.creator_id == current_user.id),
        "config": row.config or {},
        "createdAt": row.created_at.isoformat() if row.created_at else None,
        "updatedAt": row.updated_at.isoformat() if row.updated_at else None,
    }


@router.get("/api/design-scenarios")
def list_design_scenarios(
    db: Session = Depends(get_db),
    current_user: Optional[models.User] = Depends(get_optional_user),
):
    """Return all public community scenarios plus private scenarios owned by the current user."""
    query = db.query(models.DesignScenario)
    if current_user is not None:
        query = query.filter(
            or_(
                models.DesignScenario.is_public.is_(True),
                models.DesignScenario.creator_id == current_user.id,
            )
        )
    else:
        query = query.filter(models.DesignScenario.is_public.is_(True))

    rows = query.order_by(models.DesignScenario.updated_at.desc()).all()
    return [_serialize_scenario(r, current_user) for r in rows]


@router.post("/api/design-scenarios", status_code=status.HTTP_201_CREATED)
def create_design_scenario(
    payload: DesignScenarioCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Save a user-created custom system design scenario (public by default)."""
    row = models.DesignScenario(
        title=payload.title.strip(),
        summary=payload.summary.strip(),
        is_public=payload.isPublic,
        creator_id=current_user.id,
        creator_name=current_user.name,
        config=payload.config,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return _serialize_scenario(row, current_user)


@router.put("/api/design-scenarios/{scenario_id}")
def update_design_scenario(
    scenario_id: str,
    payload: DesignScenarioUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Update scenario visibility (public/private) or configuration for its owner."""
    row = db.get(models.DesignScenario, scenario_id)
    if row is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Scenario not found"
        )
    if row.creator_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the creator can modify this scenario",
        )

    if payload.title is not None:
        row.title = payload.title.strip()
    if payload.summary is not None:
        row.summary = payload.summary.strip()
    if payload.isPublic is not None:
        row.is_public = payload.isPublic
    if payload.config is not None:
        row.config = payload.config
    row.updated_at = models.now_utc()

    db.commit()
    db.refresh(row)
    return _serialize_scenario(row, current_user)


@router.delete("/api/design-scenarios/{scenario_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_design_scenario(
    scenario_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """Delete a user-created custom scenario."""
    row = db.get(models.DesignScenario, scenario_id)
    if row is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Scenario not found"
        )
    if row.creator_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the creator can delete this scenario",
        )

    db.delete(row)
    db.commit()
    return None
