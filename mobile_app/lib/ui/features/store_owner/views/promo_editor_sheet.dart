import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../../../../data/models/board_data.dart';
import '../../../core/app_strings.dart';
import '../../../core/app_theme.dart';

class PromoEditorSheet extends StatefulWidget {
  const PromoEditorSheet({
    super.key,
    required this.storeName,
    this.initialPromo,
    this.language = 'es',
  });

  final String storeName;
  final PromoItem? initialPromo;
  final String language;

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
    _draft = widget.initialPromo ?? PromoItem.empty(language: widget.language);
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
                            ? AppStrings.t(widget.language, 'promo.newTitle')
                            : AppStrings.t(widget.language, 'promo.editTitle'),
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
                    // Live 16:9 Animated TV Preview
                    _AnimatedPromoPreview(
                      draft: _draft,
                      themeMeta: themeMeta,
                      storeName: widget.storeName,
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
                        for (final t in AppStrings.promoThemesForLang(widget.language))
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
                      decoration: InputDecoration(
                        labelText: widget.language == 'zh' ? '顶部标签' : 'Etiqueta superior',
                        hintText: widget.language == 'zh'
                            ? '例如：2027 新春特惠、双11狂欢、买一送一'
                            : 'ej. CYBER WEEK, LIQUIDACIÓN, 2x1',
                      ),
                      onChanged: (v) =>
                          setState(() => _draft = _draft.copyWith(tag: v)),
                    ),
                    const SizedBox(height: 12),

                    TextField(
                      controller: _titleCtrl,
                      decoration: InputDecoration(
                        labelText: widget.language == 'zh' ? '主标题 *' : 'Título principal *',
                        hintText: widget.language == 'zh'
                            ? '例如：2027 丁未羊年新春礼盒'
                            : 'ej. 2x1 en Bizcochos Calentitos',
                      ),
                      onChanged: (v) =>
                          setState(() => _draft = _draft.copyWith(titulo: v)),
                    ),
                    const SizedBox(height: 12),

                    TextField(
                      controller: _subtitleCtrl,
                      decoration: InputDecoration(
                        labelText: widget.language == 'zh' ? '副标题 / 活动详情' : 'Subtítulo / Descripción',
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
                            decoration: InputDecoration(
                              labelText: widget.language == 'zh' ? '活动价 (¥)' : 'Precio actual',
                              hintText: widget.language == 'zh' ? '¥ 88' : r'$ 190',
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
                            decoration: InputDecoration(
                              labelText: widget.language == 'zh' ? '划线原价（选填）' : 'Precio anterior (opcional)',
                              hintText: widget.language == 'zh' ? '¥ 168' : r'$ 280',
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
                      decoration: InputDecoration(
                        labelText: widget.language == 'zh' ? '底部备注' : 'Nota al pie',
                        hintText: widget.language == 'zh'
                            ? '例如：2027 羊年大吉 • 限量供应'
                            : 'ej. Solo por hoy • Efectivo o Débito',
                      ),
                      onChanged: (v) =>
                          setState(() => _draft = _draft.copyWith(nota: v)),
                    ),
                    const SizedBox(height: 14),

                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          widget.language == 'zh' ? '动态脉冲强度（1 至 5 级）' : 'INTENSIDAD DE ANIMACIÓN (1 AL 5)',
                          style: const TextStyle(
                            fontSize: 11.5,
                            fontWeight: FontWeight.w800,
                            color: AppTheme.gold,
                          ),
                        ),
                        Text(
                          widget.language == 'zh' ? '等级 ${_draft.animacionNivel} / 5' : 'Nivel ${_draft.animacionNivel} / 5',
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w900,
                            color: AppTheme.emerald,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        for (final (lvl, lbl) in (widget.language == 'zh'
                            ? const [
                                (1, '柔和'),
                                (2, '适中'),
                                (3, '较强'),
                                (4, '强烈'),
                                (5, '极强'),
                              ]
                            : const [
                                (1, 'Suave'),
                                (2, 'Media'),
                                (3, 'Fuerte'),
                                (4, 'Alta'),
                                (5, 'Máx.'),
                              ]))
                          Expanded(
                            child: Padding(
                              padding:
                                  const EdgeInsets.symmetric(horizontal: 2.5),
                              child: InkWell(
                                borderRadius: BorderRadius.circular(12),
                                onTap: () => setState(
                                  () => _draft = _draft.copyWith(
                                    animacionNivel: lvl,
                                  ),
                                ),
                                child: Container(
                                  padding:
                                      const EdgeInsets.symmetric(vertical: 8),
                                  decoration: BoxDecoration(
                                    color: _draft.animacionNivel == lvl
                                        ? AppTheme.gold
                                        : const Color(0xFF0B1120),
                                    borderRadius: BorderRadius.circular(12),
                                    border: Border.all(
                                      color: _draft.animacionNivel == lvl
                                          ? Colors.white
                                          : Colors.white24,
                                      width: _draft.animacionNivel == lvl
                                          ? 1.8
                                          : 1,
                                    ),
                                  ),
                                  child: Column(
                                    children: [
                                      Text(
                                        '$lvl',
                                        style: TextStyle(
                                          fontSize: 14,
                                          fontWeight: FontWeight.w900,
                                          color: _draft.animacionNivel == lvl
                                              ? Colors.black
                                              : Colors.white,
                                        ),
                                      ),
                                      Text(
                                        lbl,
                                        style: TextStyle(
                                          fontSize: 9.5,
                                          fontWeight: FontWeight.w700,
                                          color: _draft.animacionNivel == lvl
                                              ? Colors.black87
                                              : Colors.white60,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            ),
                          ),
                      ],
                    ),
                    const SizedBox(height: 10),

                    SwitchListTile(
                      contentPadding: EdgeInsets.zero,
                      title: Text(
                        widget.language == 'zh' ? '在电视轮播中显示此海报' : 'Mostrar esta publicidad en la TV',
                        style: const TextStyle(fontWeight: FontWeight.w700),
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


class _AnimatedPromoPreview extends StatefulWidget {
  const _AnimatedPromoPreview({
    required this.draft,
    required this.themeMeta,
    required this.storeName,
  });

  final PromoItem draft;
  final PromoThemeMeta themeMeta;
  final String storeName;

  @override
  State<_AnimatedPromoPreview> createState() => _AnimatedPromoPreviewState();
}

class _AnimatedPromoPreviewState extends State<_AnimatedPromoPreview>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 6),
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  double _pulseScaleForLevel(int level, double t) {
    final maxDelta = switch (level.clamp(1, 5)) {
      1 => 0.03,
      2 => 0.07,
      3 => 0.12,
      4 => 0.17,
      _ => 0.24,
    };
    final speedCycles = switch (level.clamp(1, 5)) {
      1 => 2.0,
      2 => 2.5,
      3 => 3.0,
      4 => 3.5,
      _ => 4.0,
    };
    final wave = 0.5 + 0.5 * math.sin(t * 2 * math.pi * speedCycles);
    return 1.0 + maxDelta * wave;
  }

  @override
  Widget build(BuildContext context) {
    final draft = widget.draft;
    final themeMeta = widget.themeMeta;
    final isSplit = draft.modelo == 'dividido';
    final isList = draft.modelo == 'lista';
    final isTilted = draft.modelo == 'inclinado';
    final isShowcase = draft.modelo == 'vitrina';
    final isUrgent = draft.modelo == 'urgencia';
    final isClassic = draft.modelo == 'clasico';

    return AspectRatio(
      aspectRatio: 16 / 9,
      child: ClipRRect(
        borderRadius: BorderRadius.circular(18),
        child: Stack(
          fit: StackFit.expand,
          children: [
            DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: themeMeta.gradient,
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
              ),
            ),
            AnimatedBuilder(
              animation: _controller,
              builder: (context, _) {
                return CustomPaint(
                  painter: _SeasonalBackdropPainter(
                    themeId: draft.tema,
                    accent: themeMeta.accent,
                    progress: _controller.value,
                  ),
                );
              },
            ),
            AnimatedBuilder(
              animation: _controller,
              builder: (context, _) {
                final pulseScale = _pulseScaleForLevel(
                  draft.animacionNivel,
                  _controller.value,
                );
                return Container(
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(
                      color: themeMeta.accent
                          .withValues(alpha: isShowcase ? 0.95 : 0.7),
                      width: isShowcase ? 3.0 : 1.5,
                    ),
                  ),
                  padding: EdgeInsets.all(isShowcase ? 10 : 14),
                  child: Container(
                    decoration: isShowcase
                        ? BoxDecoration(
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(
                              color: Colors.white.withValues(alpha: 0.45),
                              width: 1,
                            ),
                            color: Colors.black.withValues(alpha: 0.2),
                          )
                        : null,
                    padding: isShowcase ? const EdgeInsets.all(8) : null,
                    child: isSplit
                        ? _buildSplitLayout(draft, themeMeta, pulseScale)
                        : isList
                            ? _buildListLayout(draft, themeMeta, pulseScale)
                            : _buildStandardLayout(
                                draft,
                                themeMeta,
                                pulseScale: pulseScale,
                                isTilted: isTilted,
                                isUrgent: isUrgent,
                                isCentered: isClassic || isShowcase,
                              ),
                  ),
                );
              },
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildListLayout(
    PromoItem draft,
    PromoThemeMeta themeMeta,
    double pulseScale,
  ) {
    final items = draft.subtitulo
        .split(RegExp(r'\||\n'))
        .map((e) => e.trim())
        .where((e) => e.isNotEmpty)
        .take(3)
        .toList();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Expanded(
              child: Text(
                draft.titulo.isEmpty ? 'MENÚ / COMBO DEL DÍA' : draft.titulo,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 15,
                  fontWeight: FontWeight.w900,
                ),
              ),
            ),
            const SizedBox(width: 6),
            Transform.scale(
              scale: pulseScale,
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                decoration: BoxDecoration(
                  color: themeMeta.accent,
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Text(
                  draft.precio.isEmpty ? r'$ 0' : draft.precio,
                  style: const TextStyle(
                    color: Colors.black,
                    fontSize: 12,
                    fontWeight: FontWeight.w900,
                  ),
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 6),
        Expanded(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              for (final item in items.isEmpty
                  ? ['Separar ítems con | o Enter']
                  : items)
                Padding(
                  padding: const EdgeInsets.symmetric(vertical: 1.5),
                  child: Text(
                    '★ $item',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
            ],
          ),
        ),
        if (draft.nota.isNotEmpty)
          Text(
            draft.nota,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(
              color: Colors.white.withValues(alpha: 0.8),
              fontSize: 9.5,
              fontWeight: FontWeight.w600,
            ),
          ),
      ],
    );
  }

  Widget _buildStandardLayout(
    PromoItem draft,
    PromoThemeMeta themeMeta, {
    required double pulseScale,
    required bool isTilted,
    required bool isUrgent,
    required bool isCentered,
  }) {
    return Column(
      crossAxisAlignment:
          isCentered ? CrossAxisAlignment.center : CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Transform.rotate(
              angle: isTilted ? -0.04 : 0,
              child: Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                decoration: BoxDecoration(
                  color: isUrgent ? const Color(0xFFFACC15) : themeMeta.accent,
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  '${themeMeta.emoji} ${draft.tag.isEmpty ? "OFERTA" : draft.tag}',
                  style: const TextStyle(
                    color: Colors.black,
                    fontWeight: FontWeight.w900,
                    fontSize: 10,
                  ),
                ),
              ),
            ),
            Text(
              widget.storeName.toUpperCase(),
              style: TextStyle(
                color: Colors.white.withValues(alpha: 0.9),
                fontSize: 10,
                fontWeight: FontWeight.w800,
              ),
            ),
          ],
        ),
        const Spacer(),
        Text(
          draft.titulo.isEmpty ? 'TÍTULO DE TU OFERTA' : draft.titulo,
          textAlign: isCentered ? TextAlign.center : TextAlign.start,
          maxLines: 2,
          overflow: TextOverflow.ellipsis,
          style: const TextStyle(
            color: Colors.white,
            fontSize: 18,
            fontWeight: FontWeight.w900,
            height: 1.08,
            shadows: [
              Shadow(
                color: Colors.black54,
                blurRadius: 8,
                offset: Offset(0, 2),
              ),
            ],
          ),
        ),
        if (draft.subtitulo.isNotEmpty) ...[
          const SizedBox(height: 3),
          Text(
            draft.subtitulo,
            textAlign: isCentered ? TextAlign.center : TextAlign.start,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(
              color: Colors.white.withValues(alpha: 0.88),
              fontSize: 11,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
        const Spacer(),
        Row(
          mainAxisAlignment: isCentered
              ? MainAxisAlignment.center
              : MainAxisAlignment.start,
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            if (draft.precioAnterior.isNotEmpty) ...[
              Text(
                isUrgent ? 'ANTES ${draft.precioAnterior}' : draft.precioAnterior,
                style: TextStyle(
                  color: Colors.white.withValues(alpha: 0.78),
                  fontSize: 12,
                  decoration: TextDecoration.lineThrough,
                  fontWeight: FontWeight.w800,
                ),
              ),
              const SizedBox(width: 8),
            ],
            Transform.scale(
              scale: pulseScale,
              child: Transform.rotate(
                angle: isTilted ? -0.03 : 0,
                child: Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                  decoration: BoxDecoration(
                    color: isUrgent
                        ? const Color(0xFFFACC15)
                        : Colors.black.withValues(alpha: 0.45),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: isUrgent ? Colors.white : themeMeta.accent,
                      width: 1.5,
                    ),
                  ),
                  child: Text(
                    draft.precio.isEmpty ? r'$ 0' : draft.precio,
                    style: TextStyle(
                      color: isUrgent ? Colors.black : themeMeta.accent,
                      fontSize: 20,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                ),
              ),
            ),
            if (!isCentered) const Spacer(),
            if (!isCentered && draft.nota.isNotEmpty)
              Flexible(
                child: Text(
                  draft.nota,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    color: Colors.white.withValues(alpha: 0.82),
                    fontSize: 10,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
          ],
        ),
      ],
    );
  }

  Widget _buildSplitLayout(
    PromoItem draft,
    PromoThemeMeta themeMeta,
    double pulseScale,
  ) {
    return Row(
      children: [
        Expanded(
          flex: 3,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                decoration: BoxDecoration(
                  color: themeMeta.accent,
                  borderRadius: BorderRadius.circular(14),
                ),
                child: Text(
                  '${themeMeta.emoji} ${draft.tag.isEmpty ? "OFERTA" : draft.tag}',
                  style: const TextStyle(
                    color: Colors.black,
                    fontSize: 9.5,
                    fontWeight: FontWeight.w900,
                  ),
                ),
              ),
              const SizedBox(height: 8),
              Text(
                draft.titulo.isEmpty ? 'TÍTULO DE TU OFERTA' : draft.titulo,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 16,
                  fontWeight: FontWeight.w900,
                  height: 1.08,
                ),
              ),
              if (draft.subtitulo.isNotEmpty) ...[
                const SizedBox(height: 4),
                Text(
                  draft.subtitulo,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    color: Colors.white.withValues(alpha: 0.84),
                    fontSize: 10.5,
                  ),
                ),
              ],
            ],
          ),
        ),
        const SizedBox(width: 10),
        Expanded(
          flex: 2,
          child: Transform.scale(
            scale: pulseScale,
            child: Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: Colors.black.withValues(alpha: 0.42),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: themeMeta.accent, width: 1.5),
              ),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  if (draft.precioAnterior.isNotEmpty)
                    Text(
                      draft.precioAnterior,
                      style: TextStyle(
                        color: Colors.white.withValues(alpha: 0.65),
                        fontSize: 11.5,
                        decoration: TextDecoration.lineThrough,
                      ),
                    ),
                  FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Text(
                      draft.precio.isEmpty ? r'$ 0' : draft.precio,
                      style: TextStyle(
                        color: themeMeta.accent,
                        fontSize: 22,
                        fontWeight: FontWeight.w900,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _SeasonalBackdropPainter extends CustomPainter {
  const _SeasonalBackdropPainter({
    required this.themeId,
    required this.accent,
    required this.progress,
  });

  final String themeId;
  final Color accent;
  final double progress;

  @override
  void paint(Canvas canvas, Size size) {
    final t = progress * 2 * math.pi;

    switch (themeId) {
      case 'navidad':
        _paintNavidad(canvas, size, t);
      case 'cyberweek':
        _paintCyberWeek(canvas, size, t);
      case 'halloween':
        _paintHalloween(canvas, size, t);
      case 'liquidacion':
        _paintLiquidacion(canvas, size);
      case 'blackfriday':
        _paintBlackFriday(canvas, size, t);
      case 'especial':
        _paintEspecial(canvas, size, t);
      default:
        _paintAmbientGlow(canvas, size, t);
    }
  }

  void _paintNavidad(Canvas canvas, Size size, double t) {
    // Festive pine silhouette on right
    final treePaint = Paint()
      ..color = const Color(0xFF16A34A).withValues(alpha: 0.34);
    final cx = size.width * 0.86;
    for (var tier = 0; tier < 3; tier++) {
      final topY = size.height * (0.20 + tier * 0.17);
      final halfW = size.width * (0.06 + tier * 0.032);
      final path = Path()
        ..moveTo(cx, topY)
        ..lineTo(cx - halfW, topY + size.height * 0.24)
        ..lineTo(cx + halfW, topY + size.height * 0.24)
        ..close();
      canvas.drawPath(path, treePaint);
    }

    // Star on tree top (pulsing)
    final starPulse = 0.65 + 0.35 * math.sin(t * 2);
    canvas.drawCircle(
      Offset(cx, size.height * 0.18),
      5.5 * starPulse,
      Paint()..color = const Color(0xFFFDE047).withValues(alpha: 0.85),
    );

    // Falling snowflakes
    final snowPaint = Paint()..color = Colors.white.withValues(alpha: 0.65);
    for (var i = 0; i < 18; i++) {
      final x = ((i * 0.173 + 0.05) % 1.0) * size.width +
          math.sin(t + i) * 5.0;
      final y = (((i * 0.29 + progress) % 1.0)) * size.height;
      final r = 1.6 + (i % 3) * 0.9;
      canvas.drawCircle(Offset(x, y), r, snowPaint);
    }

    // Twinkling fairy lights along top
    final lightColors = [
      const Color(0xFFFDE047),
      const Color(0xFFEF4444),
      const Color(0xFF22C55E),
      const Color(0xFF38BDF8),
    ];
    for (var i = 0; i < 10; i++) {
      final lx = size.width * (0.05 + i * 0.10);
      final ly = 7.0 + math.sin(i * 0.9) * 3.0;
      final alpha = 0.45 + 0.55 * (0.5 + 0.5 * math.sin(t * 2 + i * 1.1));
      canvas.drawCircle(
        Offset(lx, ly),
        3.2,
        Paint()..color = lightColors[i % lightColors.length].withValues(alpha: alpha),
      );
    }
  }

  void _paintCyberWeek(Canvas canvas, Size size, double t) {
    final gridPaint = Paint()
      ..color = const Color(0xFF22D3EE).withValues(alpha: 0.18)
      ..strokeWidth = 1;
    const step = 22.0;
    final offset = (progress * step) % step;
    for (var x = offset; x < size.width; x += step) {
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), gridPaint);
    }
    for (var y = offset; y < size.height; y += step) {
      canvas.drawLine(Offset(0, y), Offset(size.width, y), gridPaint);
    }
    // Animated neon scanline
    final scanY = progress * size.height;
    canvas.drawLine(
      Offset(0, scanY),
      Offset(size.width, scanY),
      Paint()
        ..color = const Color(0xFF22D3EE).withValues(alpha: 0.55)
        ..strokeWidth = 2.2,
    );
    // Corner glow
    final pulse = 0.2 + 0.15 * math.sin(t * 2);
    canvas.drawCircle(
      Offset(size.width * 0.88, size.height * 0.25),
      44,
      Paint()..color = const Color(0xFFA855F7).withValues(alpha: pulse),
    );
  }

  void _paintHalloween(Canvas canvas, Size size, double t) {
    // Glowing moon
    final moonGlow = 0.22 + 0.12 * math.sin(t);
    canvas.drawCircle(
      Offset(size.width * 0.85, size.height * 0.26),
      26,
      Paint()..color = const Color(0xFFFB923C).withValues(alpha: moonGlow),
    );
    canvas.drawCircle(
      Offset(size.width * 0.85, size.height * 0.26),
      15,
      Paint()..color = const Color(0xFFFDE047).withValues(alpha: 0.55),
    );

    // Floating embers
    for (var i = 0; i < 14; i++) {
      final x = ((i * 0.21 + 0.08) % 1.0) * size.width + math.cos(t + i) * 6;
      final y = (1.0 - ((i * 0.19 + progress) % 1.0)) * size.height;
      canvas.drawCircle(
        Offset(x, y),
        2.2 + (i % 2),
        Paint()..color = const Color(0xFFFB923C).withValues(alpha: 0.55),
      );
    }
  }

  void _paintLiquidacion(Canvas canvas, Size size) {
    final stripePaint = Paint()
      ..color = const Color(0xFFFACC15).withValues(alpha: 0.16)
      ..strokeWidth = 10;
    const spacing = 36.0;
    final shift = progress * spacing;
    for (var x = -size.height; x < size.width + size.height; x += spacing) {
      canvas.drawLine(
        Offset(x + shift, 0),
        Offset(x + shift - size.height * 0.6, size.height),
        stripePaint,
      );
    }
  }

  void _paintBlackFriday(Canvas canvas, Size size, double t) {
    final sweepX = (0.15 + 0.7 * (0.5 + 0.5 * math.sin(t))) * size.width;
    canvas.drawCircle(
      Offset(sweepX, size.height * 0.3),
      64,
      Paint()..color = const Color(0xFFFACC15).withValues(alpha: 0.14),
    );
    final linePaint = Paint()
      ..color = const Color(0xFFFACC15).withValues(alpha: 0.35)
      ..strokeWidth = 1.5;
    canvas.drawLine(
      Offset(0, size.height * 0.16),
      Offset(size.width, size.height * 0.16),
      linePaint,
    );
  }

  void _paintEspecial(Canvas canvas, Size size, double t) {
    for (var i = 0; i < 16; i++) {
      final x = ((i * 0.19 + 0.06) % 1.0) * size.width;
      final y = ((i * 0.27 + 0.1) % 1.0) * size.height + math.sin(t + i) * 4;
      final alpha = 0.25 + 0.55 * (0.5 + 0.5 * math.sin(t * 2 + i));
      canvas.drawCircle(
        Offset(x, y),
        2.5 + (i % 3),
        Paint()..color = const Color(0xFFFDE047).withValues(alpha: alpha),
      );
    }
  }

  void _paintAmbientGlow(Canvas canvas, Size size, double t) {
    final dx = math.cos(t) * 14;
    final dy = math.sin(t) * 8;
    canvas.drawCircle(
      Offset(size.width * 0.85 + dx, size.height * 0.25 + dy),
      48,
      Paint()..color = accent.withValues(alpha: 0.16),
    );
  }

  @override
  bool shouldRepaint(covariant _SeasonalBackdropPainter oldDelegate) {
    return oldDelegate.progress != progress ||
        oldDelegate.themeId != themeId ||
        oldDelegate.accent != accent;
  }
}
