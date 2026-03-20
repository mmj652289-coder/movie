from typing import Optional
from pydantic import BaseModel, Field


class UserLogin(BaseModel):
    """用户登录模式"""
    username: str = Field(..., min_length=2, max_length=50, description="用户名")
    password: str = Field(..., min_length=4, max_length=100, description="密码")


class UserRegister(BaseModel):
    """用户注册模式"""
    username: str = Field(..., min_length=2, max_length=50, description="用户名")
    password: str = Field(..., min_length=4, max_length=100, description="密码")
    confirm_password: str = Field(..., min_length=4, max_length=100, description="确认密码")


class UserResponse(BaseModel):
    """用户响应模式"""
    id: str
    username: str
    is_admin: bool
    created_at: Optional[str] = None
    is_active: bool
    
    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    """令牌响应模式"""
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
