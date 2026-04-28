from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional
from datetime import datetime


class UserRegister(BaseModel):
    nome: str
    email: EmailStr
    password: str
    role: Optional[str] = "publico"
    cpf: Optional[str] = None
    telefone: Optional[str] = None

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Senha deve ter no mínimo 8 caracteres")
        return v

    @field_validator("role")
    @classmethod
    def validate_role(cls, v: str) -> str:
        allowed = {"admin_mdr", "coordenador", "comite_gestor", "produtor", "publico"}
        if v not in allowed:
            raise ValueError(f"Role inválido. Permitidos: {allowed}")
        return v


class UserLogin(BaseModel):
    username: str  # email used as username
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    nome: str
    role: str


class UserOut(BaseModel):
    id: int
    nome: str
    email: str
    role: str
    cpf: Optional[str] = None
    telefone: Optional[str] = None
    ativo: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    nome: Optional[str] = None
    telefone: Optional[str] = None
    cpf: Optional[str] = None
    ativo: Optional[bool] = None
    role: Optional[str] = None

    @field_validator("role")
    @classmethod
    def validate_role(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        allowed = {"admin_mdr", "coordenador", "comite_gestor", "produtor", "publico"}
        if v not in allowed:
            raise ValueError(f"Role inválido. Permitidos: {allowed}")
        return v


class PasswordChange(BaseModel):
    current_password: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Senha deve ter no mínimo 8 caracteres")
        return v
