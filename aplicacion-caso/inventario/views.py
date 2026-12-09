from django.db import IntegrityError, transaction
from django.http import HttpResponseBadRequest
from django.shortcuts import redirect, render
from django.views.decorators.http import require_http_methods

from .forms import ActivoForm, CategoriaForm
from .models import Activo, Categoria


@require_http_methods(["GET", "POST"])
def inventario(request):
    category_form = CategoriaForm(prefix="categoria")
    asset_form = ActivoForm(prefix="activo")

    if request.method == "POST":
        action = request.POST.get("accion")
        if action == "categoria":
            category_form = CategoriaForm(request.POST, prefix="categoria")
            form = category_form
        elif action == "activo":
            asset_form = ActivoForm(request.POST, prefix="activo")
            form = asset_form
        else:
            return HttpResponseBadRequest("Acción desconocida.")

        if form.is_valid():
            try:
                with transaction.atomic():
                    form.save()
            except IntegrityError:
                form.add_error(None, "No se pudo guardar. Revisa el identificador y la categoría.")
            else:
                return redirect("inventario")

    return render(request, "inventario/index.html", {
        "category_form": category_form,
        "asset_form": asset_form,
        "has_categories": Categoria.objects.exists(),
        "assets": Activo.objects.select_related("categoria"),
    })
