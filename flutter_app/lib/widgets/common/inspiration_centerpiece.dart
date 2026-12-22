import 'dart:async';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../models/models.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';

class InspirationCenterpiece extends StatefulWidget {
  const InspirationCenterpiece({super.key});

  @override
  State<InspirationCenterpiece> createState() => _InspirationCenterpieceState();
}

class _InspirationCenterpieceState extends State<InspirationCenterpiece>
    with SingleTickerProviderStateMixin {
  late AnimationController _animController;
  Timer? _quoteTimer;
  int _quoteIndex = 0;

  static const List<String> _quotes = [
    'العلمُ نورٌ والنجاحُ ثمرةُ الاجتهادِ والمثابرة',
    'أبناؤنا أمانةٌ في أعناقنا نحو مستقبلٍ مشرق',
    'التعاونُ بين البيت والمدرسة يصنع المعجزات',
    'اقرأ وارتقِ، فبالمعرفة تُبنى الأوطان وتزدهر الحضارات',
  ];

  @override
  void initState() {
    super.initState();
    _animController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 4),
    )..repeat(reverse: true);
    _quoteTimer = Timer.periodic(const Duration(seconds: 7), (_) {
      if (mounted) setState(() => _quoteIndex = (_quoteIndex + 1) % _quotes.length);
    });
  }

  @override
  void dispose() {
    _animController.dispose();
    _quoteTimer?.cancel();
    super.dispose();
  }

  Color _glowColor(String style) {
    switch (style) {
      case 'gold':
        return AppColors.amber;
      case 'rose':
        return AppColors.rose;
      case 'none':
        return Colors.transparent;
      case 'cyan':
      default:
        return AppColors.cyan;
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final cfg = app.inspirationConfig;
    if (!cfg.enabled) return const SizedBox.shrink();
    final active = cfg.activeImage;
    final isProgrammer = app.currentUser?.role == UserRole.programmer;
    final glow = _glowColor(active.glowStyle);

    return Padding(
      padding: const EdgeInsets.only(top: 16, bottom: 20),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Column(
            children: [
              AnimatedBuilder(
                animation: _animController,
                builder: (context, child) {
                  final t = _animController.value;
                  final dy = active.animationType == 'float'
                      ? (t - 0.5) * -10
                      : 0.0;
                  final scale = active.animationType == 'pulse'
                      ? 0.98 + t * 0.04
                      : 1.0;
                  return Transform.translate(
                    offset: Offset(0, dy),
                    child: Transform.scale(scale: scale, child: child),
                  );
                },
                child: Stack(
                  alignment: Alignment.center,
                  children: [
                    if (glow != Colors.transparent)
                      Container(
                        width: 290,
                        height: 290,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          boxShadow: [
                            BoxShadow(
                              color: glow.withOpacity(0.28),
                              blurRadius: 70,
                              spreadRadius: 15,
                            ),
                          ],
                        ),
                      ),
                    Opacity(
                      opacity: active.opacity.clamp(0.2, 1.0),
                      child: SizedBox(
                        width: 300,
                        height: 300,
                        child: active.vignette
                            ? ShaderMask(
                                shaderCallback: (rect) => RadialGradient(
                                  colors: [
                                    Colors.white,
                                    Colors.white.withOpacity(0.85),
                                    Colors.transparent,
                                  ],
                                  stops: const [0.45, 0.72, 0.98],
                                ).createShader(rect),
                                blendMode: BlendMode.dstIn,
                                child: SmartImage(
                                  source: active.imageUrl,
                                  width: 300,
                                  height: 300,
                                  fit: BoxFit.cover,
                                  borderRadius: BorderRadius.circular(150),
                                ),
                              )
                            : SmartImage(
                                source: active.imageUrl,
                                width: 300,
                                height: 300,
                                fit: BoxFit.cover,
                                borderRadius: BorderRadius.circular(28),
                              ),
                      ),
                    ),
                    if (isProgrammer)
                      Positioned(
                        top: 8,
                        left: 8,
                        child: ElevatedButton.icon(
                          style: ElevatedButton.styleFrom(
                            backgroundColor: const Color(0xFF0F172A),
                            foregroundColor: const Color(0xFF22D3EE),
                            padding: const EdgeInsets.symmetric(
                                horizontal: 10, vertical: 6),
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(12),
                              side: const BorderSide(color: Color(0xFF22D3EE)),
                            ),
                          ),
                          onPressed: () {
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(
                                content: Text(
                                    'افتح بطاقة "استوديو الإلهام البصري" من لوحة المبرمج للتعديل المباشر'),
                              ),
                            );
                          },
                          icon: const Icon(Icons.auto_fix_high, size: 14),
                          label: const Text('تخصيص',
                              style: TextStyle(fontSize: 11)),
                        ),
                      ),
                  ],
                ),
              ),
              const SizedBox(height: 10),
              AnimatedSwitcher(
                duration: const Duration(milliseconds: 500),
                child: Padding(
                  key: ValueKey(_quoteIndex),
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  child: Text(
                    active.quote.isNotEmpty
                        ? active.quote
                        : _quotes[_quoteIndex],
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 13.5,
                      fontWeight: FontWeight.w800,
                      color: app.isDark
                          ? const Color(0xFF67E8F9)
                          : const Color(0xFF334155),
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 4),
              const Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.auto_awesome,
                      size: 13, color: Color(0xFF818CF8)),
                  SizedBox(width: 5),
                  Text(
                    'منظومة مدرستي الذكية • إشراقة علمٍ متجددة',
                    style: TextStyle(fontSize: 10.5, color: Colors.white54),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
