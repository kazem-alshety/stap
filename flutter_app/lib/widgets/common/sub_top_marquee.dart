import 'dart:async';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';

class SubTopMarquee extends StatefulWidget {
  const SubTopMarquee({super.key});

  @override
  State<SubTopMarquee> createState() => _SubTopMarqueeState();
}

class _SubTopMarqueeState extends State<SubTopMarquee> {
  final ScrollController _scrollController = ScrollController();
  Timer? _timer;
  bool _dismissed = false;
  bool _expanded = false;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(milliseconds: 55), (_) {
      if (!mounted || !_scrollController.hasClients) return;
      final max = _scrollController.position.maxScrollExtent;
      if (max <= 0) return;
      final next = _scrollController.offset + 1.2;
      if (next >= max) {
        _scrollController.jumpTo(0);
      } else {
        _scrollController.jumpTo(next);
      }
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_dismissed) return const SizedBox.shrink();
    final app = context.watch<AppProvider>();
    final urgent = app.announcements.where((a) => a.isUrgent).toList();
    if (urgent.isEmpty) return const SizedBox.shrink();

    final isDark = app.isDark;
    final tickerText = urgent
        .map((a) => '📢 ${a.title}: ${a.content}')
        .join('   •   ');

    return Padding(
      padding: const EdgeInsets.fromLTRB(12, 2, 12, 6),
      child: Column(
        children: [
          GestureDetector(
            onTap: () => setState(() => _expanded = !_expanded),
            child: Container(
              height: 36,
              padding: const EdgeInsets.symmetric(horizontal: 10),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(14),
                gradient: LinearGradient(
                  colors: isDark
                      ? [
                          const Color(0xFF881337).withOpacity(0.92),
                          const Color(0xFF9F1239).withOpacity(0.85),
                        ]
                      : [
                          const Color(0xFFDC2626),
                          const Color(0xFFE11D48),
                        ],
                ),
                border: Border.all(
                  color: Colors.roseAccentCompat.withOpacity(0.5),
                ),
                boxShadow: [
                  BoxShadow(
                    color: AppColors.rose.withOpacity(0.3),
                    blurRadius: 10,
                  ),
                ],
              ),
              child: Row(
                children: [
                  Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                    decoration: BoxDecoration(
                      color: Colors.black26,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: const Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(Icons.campaign, size: 14, color: Colors.amber),
                        SizedBox(width: 4),
                        Text(
                          'عاجل',
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w900,
                            color: Colors.white,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: SingleChildScrollView(
                      controller: _scrollController,
                      scrollDirection: Axis.horizontal,
                      child: Row(
                        children: [
                          Text(
                            '$tickerText     •     $tickerText',
                            style: const TextStyle(
                              fontSize: 11.5,
                              fontWeight: FontWeight.w800,
                              color: Colors.white,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  IconButton(
                    padding: EdgeInsets.zero,
                    constraints: const BoxConstraints(minWidth: 28),
                    onPressed: () => setState(() => _dismissed = true),
                    icon: const Icon(Icons.close,
                        size: 16, color: Colors.white70),
                  ),
                ],
              ),
            ),
          ),
          if (_expanded)
            Padding(
              padding: const EdgeInsets.only(top: 6),
              child: GlassCard(
                padding: const EdgeInsets.all(12),
                borderRadius: 18,
                borderColor: AppColors.rose.withOpacity(0.45),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: urgent.map((a) {
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 8),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            a.title,
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w900,
                              color: Color(0xFFFDA4AF),
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            a.content,
                            style: const TextStyle(
                                fontSize: 11, color: Colors.white70),
                          ),
                          Text(
                            'المصدر: ${a.authorName} • ${a.createdAt}',
                            style: const TextStyle(
                                fontSize: 9.5, color: Colors.white54),
                          ),
                        ],
                      ),
                    );
                  }).toList(),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

extension _RoseCompat on Colors {
  static const Color roseAccentCompat = Color(0xFFFB7185);
}
