import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
SECRET_KEY = os.environ["CASO_SECRET_KEY"]
DEBUG = os.environ.get("CASO_DEBUG") == "1"
ALLOWED_HOSTS = [
    host.strip()
    for host in os.environ.get("CASO_HOSTS", "localhost,127.0.0.1").split(",")
    if host.strip()
]

ROOT_URLCONF = "inventario.urls"
WSGI_APPLICATION = "inventario.wsgi.application"
INSTALLED_APPS = ["inventario"]
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
TEMPLATES = [{
    "BACKEND": "django.template.backends.django.DjangoTemplates",
    "APP_DIRS": True,
    "OPTIONS": {"context_processors": ["django.template.context_processors.request"]},
}]

if os.environ.get("CASO_SQLITE") == "1":
    DATABASES = {"default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "inventario.sqlite3",
    }}
else:
    DATABASES = {"default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": "ti3062_04",
        "USER": os.environ["CASO_DB_USER"],
        "PASSWORD": os.environ["CASO_DB_PASSWORD"],
        "HOST": os.environ["CASO_DB_HOST"],
        "PORT": os.environ.get("CASO_DB_PORT", "5432"),
    }}

LANGUAGE_CODE = "es-cl"
TIME_ZONE = "America/Santiago"
USE_TZ = True
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
CSRF_COOKIE_SECURE = os.environ.get("CASO_HTTPS") == "1"
