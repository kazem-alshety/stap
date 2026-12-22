import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AppColors {
  static const Color darkBg = Color(0xFF020617);
  static const Color darkCard = Color(0xFF0F172A);
  static const Color lightBg = Color(0xFFF1F5F9);
  static const Color indigo = Color(0xFF6366F1);
  static const Color purple = Color(0xFF9333EA);
  static const Color emerald = Color(0xFF10B981);
  static const Color amber = Color(0xFFF59E0B);
  static const Color rose = Color(0xFFF43F5E);
  static const Color cyan = Color(0xFF06B6D4);
}

class AppTheme {
  static ThemeData darkTheme() {
    final base = ThemeData.dark(useMaterial3: true);
    return base.copyWith(
      scaffoldBackgroundColor: AppColors.darkBg,
      colorScheme: ColorScheme.dark(
        primary: AppColors.indigo,
        secondary: AppColors.emerald,
        surface: AppColors.darkCard,
      ),
      textTheme: GoogleFonts.cairoTextTheme(base.textTheme),
    );
  }

  static ThemeData lightTheme() {
    final base = ThemeData.light(useMaterial3: true);
    return base.copyWith(
      scaffoldBackgroundColor: AppColors.lightBg,
      colorScheme: ColorScheme.light(
        primary: AppColors.indigo,
        secondary: AppColors.emerald,
        surface: Colors.white,
      ),
      textTheme: GoogleFonts.cairoTextTheme(base.textTheme),
    );
  }
}

class GlassCard extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry? padding;
  final double borderRadius;
  final Color? borderColor;
  final List<Color>? gradientColors;

  const GlassCard({
    super.key,
    required this.child,
    this.padding,
    this.borderRadius = 24,
    this.borderColor,
    this.gradientColors,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      padding: padding ?? const EdgeInsets.all(14),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(borderRadius),
        gradient: gradientColors != null
            ? LinearGradient(
                begin: Alignment.topRight,
                end: Alignment.bottomLeft,
                colors: gradientColors!,
              )
            : null,
        color: gradientColors == null
            ? (isDark
                ? const Color(0xFF0F172A).withOpacity(0.92)
                : const Color(0xFF0F172A).withOpacity(0.94))
            : null,
        border: Border.all(
          color: borderColor ?? Colors.white.withOpacity(0.18),
          width: 1,
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.35),
            blurRadius: 20,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: child,
    );
  }
}

class SmartImage extends StatelessWidget {
  final String source;
  final double? width;
  final double? height;
  final BoxFit fit;
  final BorderRadius? borderRadius;

  const SmartImage({
    super.key,
    required this.source,
    this.width,
    this.height,
    this.fit = BoxFit.cover,
    this.borderRadius,
  });

  @override
  Widget build(BuildContext context) {
    Widget imageWidget;
    if (source.startsWith('data:image')) {
      try {
        final commaIdx = source.indexOf(',');
        final b64 = commaIdx != -1 ? source.substring(commaIdx + 1) : source;
        final bytes = base64Decode(b64);
        imageWidget = Image.memory(bytes, width: width, height: height, fit: fit);
      } catch (_) {
        imageWidget = _fallbackBox();
      }
    } else if (source.startsWith('http://') || source.startsWith('https://')) {
      imageWidget = Image.network(
        source,
        width: width,
        height: height,
        fit: fit,
        errorBuilder: (_, __, ___) => _fallbackBox(),
        loadingBuilder: (context, child, progress) {
          if (progress == null) return child;
          return Container(
            width: width,
            height: height,
            color: Colors.slate900Compat,
            child: const Center(
              child: SizedBox(
                width: 18,
                height: 18,
                child: CircularProgressIndicator(strokeWidth: 2),
              ),
            ),
          );
        },
      );
    } else if (source.startsWith('assets/')) {
      imageWidget = Image.asset(source, width: width, height: height, fit: fit);
    } else if (source.isNotEmpty) {
      final file = File(source);
      imageWidget = Image.file(
        file,
        width: width,
        height: height,
        fit: fit,
        errorBuilder: (_, __, ___) => _fallbackBox(),
      );
    } else {
      imageWidget = _fallbackBox();
    }

    if (borderRadius != null) {
      return ClipRRect(borderRadius: borderRadius!, child: imageWidget);
    }
    return imageWidget;
  }

  Widget _fallbackBox() {
    return Container(
      width: width,
      height: height,
      color: const Color(0xFF1E293B),
      child: const Icon(Icons.image_outlined, color: Colors.white54),
    );
  }
}

extension _CompatColors on Colors {
  static const Color slate900Compat = Color(0xFF0F172A);
}

class GlowingStoryAvatar extends StatelessWidget {
  final String imageUrl;
  final double size;
  final bool hasStory;
  final bool isUnread;
  final bool showOnlineDot;
  final VoidCallback? onTap;

  const GlowingStoryAvatar({
    super.key,
    required this.imageUrl,
    this.size = 42,
    this.hasStory = true,
    this.isUnread = false,
    this.showOnlineDot = false,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          Container(
            width: size,
            height: size,
            padding: const EdgeInsets.all(2.2),
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              gradient: hasStory
                  ? LinearGradient(
                      colors: isUnread
                          ? const [Color(0xFF34D399), Color(0xFF06B6D4)]
                          : const [
                              Color(0xFFFBBF24),
                              Color(0xFFF43F5E),
                              Color(0xFF6366F1),
                            ],
                    )
                  : null,
              border: !hasStory
                  ? Border.all(color: Colors.white24, width: 1.5)
                  : null,
              boxShadow: hasStory
                  ? [
                      BoxShadow(
                        color: (isUnread ? AppColors.emerald : AppColors.rose)
                            .withOpacity(0.45),
                        blurRadius: 10,
                      ),
                    ]
                  : null,
            ),
            child: ClipOval(
              child: SmartImage(
                source: imageUrl,
                width: size,
                height: size,
                fit: BoxFit.cover,
              ),
            ),
          ),
          if (showOnlineDot)
            Positioned(
              bottom: 0,
              left: 0,
              child: Container(
                width: 10,
                height: 10,
                decoration: BoxDecoration(
                  color: const Color(0xFF34D399),
                  shape: BoxShape.circle,
                  border: Border.all(color: const Color(0xFF0F172A), width: 1.5),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class MobileAppTile extends StatelessWidget {
  final String title;
  final String subtext;
  final IconData icon;
  final List<Color> gradient;
  final String? badgeText;
  final bool isExpanded;
  final VoidCallback onTap;

  const MobileAppTile({
    super.key,
    required this.title,
    required this.subtext,
    required this.icon,
    required this.gradient,
    this.badgeText,
    required this.isExpanded,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedScale(
        scale: isExpanded ? 1.05 : 1.0,
        duration: const Duration(milliseconds: 200),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Stack(
              clipBehavior: Clip.none,
              children: [
                AnimatedContainer(
                  duration: const Duration(milliseconds: 220),
                  width: 58,
                  height: 58,
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(18),
                    gradient: LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: gradient,
                    ),
                    border: isExpanded
                        ? Border.all(color: Colors.white, width: 2.5)
                        : null,
                    boxShadow: [
                      BoxShadow(
                        color: gradient.first.withOpacity(isExpanded ? 0.55 : 0.35),
                        blurRadius: isExpanded ? 14 : 8,
                        offset: const Offset(0, 4),
                      ),
                    ],
                  ),
                  child: Stack(
                    children: [
                      Positioned(
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 26,
                        child: Container(
                          decoration: BoxDecoration(
                            borderRadius: const BorderRadius.vertical(
                                top: Radius.circular(18)),
                            gradient: LinearGradient(
                              begin: Alignment.topCenter,
                              end: Alignment.bottomCenter,
                              colors: [
                                Colors.white.withOpacity(0.35),
                                Colors.transparent,
                              ],
                            ),
                          ),
                        ),
                      ),
                      Center(
                        child: Icon(icon, color: Colors.white, size: 27),
                      ),
                    ],
                  ),
                ),
                if (badgeText != null && badgeText!.isNotEmpty)
                  Positioned(
                    top: -4,
                    right: -4,
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 5, vertical: 1),
                      decoration: BoxDecoration(
                        color: const Color(0xFF0F172A),
                        borderRadius: BorderRadius.circular(999),
                        border: Border.all(color: Colors.white24),
                      ),
                      child: Text(
                        badgeText!,
                        style: const TextStyle(
                          fontSize: 9,
                          fontWeight: FontWeight.w900,
                          color: Colors.white,
                        ),
                      ),
                    ),
                  ),
                if (isExpanded)
                  Positioned(
                    bottom: -4,
                    left: 0,
                    right: 0,
                    child: Center(
                      child: Container(
                        width: 8,
                        height: 8,
                        decoration: BoxDecoration(
                          color: const Color(0xFF34D399),
                          shape: BoxShape.circle,
                          border: Border.all(
                              color: const Color(0xFF0F172A), width: 1.5),
                        ),
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 6),
            Text(
              title,
              textAlign: TextAlign.center,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 11,
                fontWeight: isExpanded ? FontWeight.w900 : FontWeight.w700,
                color: isExpanded ? const Color(0xFF34D399) : Colors.white,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class UnstackedAppCard extends StatelessWidget {
  final String title;
  final String subtext;
  final IconData icon;
  final List<Color> gradient;
  final VoidCallback onMinimize;
  final Widget child;

  const UnstackedAppCard({
    super.key,
    required this.title,
    required this.subtext,
    required this.icon,
    required this.gradient,
    required this.onMinimize,
    required this.child,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 12),
      child: GlassCard(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Container(
              padding: const EdgeInsets.only(bottom: 10),
              decoration: BoxDecoration(
                border: Border(
                  bottom: BorderSide(color: Colors.white.withOpacity(0.1)),
                ),
              ),
              child: Row(
                children: [
                  Container(
                    width: 38,
                    height: 38,
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(12),
                      gradient: LinearGradient(colors: gradient),
                    ),
                    child: Icon(icon, color: Colors.white, size: 20),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          title,
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w900,
                            color: Colors.white,
                          ),
                        ),
                        Text(
                          subtext,
                          style: const TextStyle(
                            fontSize: 10,
                            color: Colors.white60,
                          ),
                        ),
                      ],
                    ),
                  ),
                  InkWell(
                    onTap: onMinimize,
                    borderRadius: BorderRadius.circular(12),
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 10, vertical: 6),
                      decoration: BoxDecoration(
                        color: Colors.white.withOpacity(0.1),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: Colors.white12),
                      ),
                      child: const Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(Icons.keyboard_arrow_up,
                              size: 16, color: Colors.white70),
                          SizedBox(width: 3),
                          Text(
                            'تصغير',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.bold,
                              color: Colors.white70,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 10),
            child,
          ],
        ),
      ),
    );
  }
}
