from django.db import models


class Categoria(models.Model):
    nombre = models.CharField("nombre", max_length=80, unique=True)

    class Meta:
        ordering = ["nombre"]

    def __str__(self):
        return self.nombre


class Activo(models.Model):
    codigo = models.CharField("código de inventario", max_length=40, unique=True)
    nombre = models.CharField("nombre", max_length=120)
    categoria = models.ForeignKey(Categoria, on_delete=models.PROTECT)
    ubicacion = models.CharField("ubicación", max_length=120)
    registrado = models.DateTimeField("fecha de registro", auto_now_add=True)

    class Meta:
        ordering = ["-registrado", "-pk"]
