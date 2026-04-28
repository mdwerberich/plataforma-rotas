# Re-export from projetos router to keep the file structure consistent
from app.routers.projetos import monitoramentos_router as router

__all__ = ["router"]
