from django import forms

from .models import Activo, Categoria


class CategoriaForm(forms.ModelForm):
    class Meta:
        model = Categoria
        fields = ["nombre"]


class ActivoForm(forms.ModelForm):
    class Meta:
        model = Activo
        fields = ["codigo", "nombre", "categoria", "ubicacion"]
