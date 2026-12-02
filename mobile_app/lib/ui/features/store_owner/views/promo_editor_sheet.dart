import 'package:flutter/material.dart';
import '../../../../data/models/board_data.dart';
import '../../../core/app_theme.dart';

class PromoEditorSheet extends StatefulWidget {
  const PromoEditorSheet({
    super.key,
    required this.storeName,
    this.initialPromo,
  });

  final String storeName;
  final PromoItem? initialPromo;

  @override
  State<PromoEditorSheet> createState() => _PromoEditorSheetState();
}

class _PromoEditorSheetState extends State<PromoEditorSheet> {
  late PromoItem _draft;
  late final TextEditingController _tagCtrl;
  late final TextEditingController _titleCtrl;
  late final TextEditingController _subtitleCtrl;
  late final TextEditingController _priceCtrl;
  late final TextEditingController _oldPriceCtrl;
  late final TextEditingController _noteCtrl;

  @override
  void initState() {
    super.initState();
    _draft = widget.initialPromo ?? PromoItem.empty();
    _tagCtrl = TextEditingController(text: _draft.tag);
    _titleCtrl = TextEditingController(text: _draft.titulo);
    _subtitleCtrl = TextEditingController(text: _draft.subtitulo);
    _priceCtrl = TextEditingController(text: _draft.precio);
    _oldPriceCtrl = TextEditingController(text: _draft.precioAnterior);
    _noteCtrl = TextEditingController(text: _draft.nota);
  }

  @override
  void dispose() {
    _tagCtrl.dispose();
    _titleCtrl.dispose();
    _subtitleCtrl.dispose();
    _priceCtrl.dispose();
    _oldPriceCtrl.dispose();
    _noteCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final themeMeta = AppTheme.promoThemeById(_draft.tema);

    return DraggableScrollableSheet(
      initialChildSize: 0.92,
      minChildSize: 0.65,
      maxChildSize: 0.96,
      expand: false,
      builder: (context, scrollController) {
        return Container(
          decoration: const BoxDecoration(
            color: AppTheme.surfaceDark,
            borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
          ),
          child: Column(
            children: [
              const SizedBox(height: 10),
              Container(
                width: 44,
                height: 4,
                decoration: BoxDecoration(
                  color: Colors.white24,
                  borderRadius: BorderRadius.circular(10),
                ),
              ),
              Padding(
                padding:
                    const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
                child: Row(
                  children: [
                    Expanded(
                      child: Text(
                        widget.initialPromo == null
                            ? 'Nueva Publicidad TV'
                            : 'Editar Publicidad TV',
                        style: const TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w900,
                        ),
                      ),
                    ),
                    IconButton(
                      onPressed: () => Navigator.of(context).pop(),
                      icon: const Icon(Icons.close_rounded),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: ListView(
                  controller: scrollController,
                  padding: EdgeInsets.fromLTRB(
                    18,
                    0,
                    18,
                    MediaQuery.of(context).viewInsets.bottom + 24,
                  ),
                  children: [
                    // Live 16:9 TV Preview
                    AspectRatio(
                      aspectRatio: 16 / 9,
                      child: Container(
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(18),
                          gradient: LinearGradient(
                            colors: themeMeta.gradient,
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                          ),
                          border: Border.all(
                            color: themeMeta.accent.withValues(alpha: 0.7),
                            width: 1.5,
                          ),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withValues(alpha: 0.45),
                              blurRadius: 16,
                              offset: const Offset(0, 8),
                            ),
                          ],
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 10,
                                    vertical: 3,
                                  ),
                                  decoration: BoxDecoration(
                                    color: themeMeta.accent,
                                    borderRadius: BorderRadius.circular(20),
                                  ),
                                  child: Text(
                                    '${themeMeta.emoji} ${_draft.tag.isEmpty ? "OFERTA" : _draft.tag}',
                                    style: const TextStyle(
                                      color: Colors.black,
                                      fontWeight: FontWeight.w900,
                                      fontSize: 10,
                                    ),
                                  ),
                                ),
                                Text(
                                  widget.storeName.toUpperCase(),
                                  style: TextStyle(
                                    color: Colors.white.withValues(alpha: 0.85),
                                    fontSize: 10,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                              ],
                            ),
                            const Spacer(),
                            Text(
                              _draft.titulo.isEmpty
                                  ? 'TÍTULO DE TU OFERTA'
                                  : _draft.titulo,
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 18,
                                fontWeight: FontWeight.w900,
                                height: 1.1,
                              ),
                            ),
                            if (_draft.subtitulo.isNotEmpty) ...[
                              const SizedBox(height: 3),
                              Text(
                                _draft.subtitulo,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  color: Colors.white.withValues(alpha: 0.82),
                                  fontSize: 11,
                                ),
                              ),
                            ],
                            const Spacer(),
                            Row(
                              crossAxisAlignment: CrossAxisAlignment.end,
                              children: [
                                if (_draft.precioAnterior.isNotEmpty) ...[
                                  Text(
                                    _draft.precioAnterior,
                                    style: TextStyle(
                                      color:
                                          Colors.white.withValues(alpha: 0.65),
                                      fontSize: 13,
                                      decoration: TextDecoration.lineThrough,
                                      fontWeight: FontWeight.w700,
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                ],
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 12,
                                    vertical: 4,
                                  ),
                                  decoration: BoxDecoration(
                                    color: Colors.black.withValues(alpha: 0.35),
                                    borderRadius: BorderRadius.circular(12),
                                    border: Border.all(color: themeMeta.accent),
                                  ),
                                  child: Text(
                                    _draft.precio.isEmpty
                                        ? r'$ 0'
                                        : _draft.precio,
                                    style: TextStyle(
                                      color: themeMeta.accent,
                                      fontSize: 20,
                                      fontWeight: FontWeight.w900,
                                    ),
                                  ),
                                ),
                                const Spacer(),
                                if (_draft.nota.isNotEmpty)
                                  Flexible(
                                    child: Text(
                                      _draft.nota,
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: TextStyle(
                                        color: Colors.white
                                            .withValues(alpha: 0.78),
                                        fontSize: 10,
                                        fontWeight: FontWeight.w600,
                                      ),
                                    ),
                                  ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Motivos de temporada + Colores
                    const Text(
                      'MOTIVO / TEMA DE LA PANTALLA',
                      style: TextStyle(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w800,
                        color: Colors.white60,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        for (final t in AppTheme.promoThemes)
                          ChoiceChip(
                            label: Text('${t.emoji} ${t.label}'),
                            selected: _draft.tema == t.id,
                            selectedColor: t.accent,
                            labelStyle: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              color: _draft.tema == t.id
                                  ? Colors.black
                                  : Colors.white,
                            ),
                            onSelected: (_) {
                              setState(() => _draft = _draft.copyWith(tema: t.id));
                            },
                          ),
                      ],
                    ),
                    const SizedBox(height: 14),

                    // Diseño / Layout
                    DropdownButtonFormField<String>(
                      initialValue: AppTheme.promoLayouts
                              .any((l) => l.id == _draft.modelo)
                          ? _draft.modelo
                          : 'inclinado',
                      decoration: const InputDecoration(
                        labelText: 'Diseño de la diapositiva TV',
                        prefixIcon: Icon(Icons.dashboard_customize_rounded),
                      ),
                      items: [
                        for (final l in AppTheme.promoLayouts)
                          DropdownMenuItem(
                            value: l.id,
                            child: Text(l.label),
                          ),
                      ],
                      onChanged: (val) {
                        if (val != null) {
                          setState(() => _draft = _draft.copyWith(modelo: val));
                        }
                      },
                    ),
                    const SizedBox(height: 12),

                    TextField(
                      controller: _tagCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Etiqueta superior',
                        hintText: 'ej. CYBER WEEK, LIQUIDACIÓN, 2x1',
                      ),
                      onChanged: (v) =>
                          setState(() => _draft = _draft.copyWith(tag: v)),
                    ),
                    const SizedBox(height: 12),

                    TextField(
                      controller: _titleCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Título principal *',
                        hintText: 'ej. 2x1 en Bizcochos Calentitos',
                      ),
                      onChanged: (v) =>
                          setState(() => _draft = _draft.copyWith(titulo: v)),
                    ),
                    const SizedBox(height: 12),

                    TextField(
                      controller: _subtitleCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Subtítulo / Descripción',
                      ),
                      onChanged: (v) => setState(
                        () => _draft = _draft.copyWith(subtitulo: v),
                      ),
                    ),
                    const SizedBox(height: 12),

                    Row(
                      children: [
                        Expanded(
                          child: TextField(
                            controller: _priceCtrl,
                            decoration: const InputDecoration(
                              labelText: 'Precio actual',
                              hintText: r'$ 190',
                            ),
                            onChanged: (v) => setState(
                              () => _draft = _draft.copyWith(precio: v),
                            ),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: TextField(
                            controller: _oldPriceCtrl,
                            decoration: const InputDecoration(
                              labelText: 'Precio anterior (opcional)',
                              hintText: r'$ 280',
                            ),
                            onChanged: (v) => setState(
                              () => _draft = _draft.copyWith(precioAnterior: v),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),

                    TextField(
                      controller: _noteCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Nota al pie',
                        hintText: 'ej. Solo por hoy • Efectivo o Débito',
                      ),
                      onChanged: (v) =>
                          setState(() => _draft = _draft.copyWith(nota: v)),
                    ),
                    const SizedBox(height: 10),

                    SwitchListTile(
                      contentPadding: EdgeInsets.zero,
                      title: const Text(
                        'Mostrar esta publicidad en la TV',
                        style: TextStyle(fontWeight: FontWeight.w700),
                      ),
                      value: _draft.active,
                      onChanged: (v) =>
                          setState(() => _draft = _draft.copyWith(active: v)),
                    ),
                    const SizedBox(height: 12),

                    FilledButton.icon(
                      onPressed: () {
                        if (_draft.titulo.trim().isEmpty) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content:
                                  Text('Ingresá un título para la publicidad.'),
                            ),
                          );
                          return;
                        }
                        Navigator.of(context).pop(_draft);
                      },
                      icon: const Icon(Icons.tv_rounded),
                      label: const Text('GUARDAR Y ENVIAR A LA TV'),
                    ),
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}
