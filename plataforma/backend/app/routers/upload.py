import os
import uuid
import aiofiles
from fastapi import APIRouter, Depends, File, UploadFile, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.config import settings
from app.core.deps import get_current_active_user
from app.models.usuario import Usuario

router = APIRouter(prefix="/upload", tags=["Upload"])

ALLOWED_EXTENSIONS = {
    "image": {"jpg", "jpeg", "png", "gif", "webp", "svg"},
    "document": {"pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "csv"},
    "any": {"jpg", "jpeg", "png", "gif", "webp", "svg", "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "csv"},
}


def get_file_extension(filename: str) -> str:
    return filename.rsplit(".", 1)[-1].lower() if "." in filename else ""


@router.post("")
async def upload_file(
    file: UploadFile = File(...),
    entity: str = Query("misc", description="Entity folder: rota, polo, projeto, produto, etc."),
    current_user: Usuario = Depends(get_current_active_user),
):
    """Upload a file and return its relative URL path."""
    ext = get_file_extension(file.filename or "")
    if ext not in ALLOWED_EXTENSIONS["any"]:
        raise HTTPException(
            status_code=400,
            detail=f"Tipo de arquivo não permitido: .{ext}. Permitidos: {', '.join(sorted(ALLOWED_EXTENSIONS['any']))}",
        )

    # Check file size
    content = await file.read()
    if len(content) > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=413,
            detail=f"Arquivo muito grande. Máximo: {settings.MAX_UPLOAD_SIZE // 1048576}MB",
        )

    # Create entity directory
    entity_dir = os.path.join(settings.UPLOAD_DIR, entity)
    os.makedirs(entity_dir, exist_ok=True)

    # Generate unique filename
    unique_name = f"{uuid.uuid4().hex}.{ext}"
    file_path = os.path.join(entity_dir, unique_name)

    # Write file
    async with aiofiles.open(file_path, "wb") as f:
        await f.write(content)

    relative_url = f"/uploads/{entity}/{unique_name}"
    return {
        "url": relative_url,
        "filename": unique_name,
        "original_filename": file.filename,
        "size": len(content),
        "content_type": file.content_type,
    }
