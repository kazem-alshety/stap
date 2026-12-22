import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';

class InspirationImageStudio extends StatefulWidget {
  const InspirationImageStudio({super.key});

  @override
  State<InspirationImageStudio> createState() => _InspirationImageStudioState();
}

class _InspirationImageStudioState extends State<InspirationImageStudio> {
  final _titleCtrl = TextEditingController();
  final _urlCtrl = TextEditingController();
  final _quoteCtrl = TextEditingController();

  @override
  void dispose() {
    _titleCtrl.dispose();
    _urlCtrl.dispose();
    _quoteCtrl.dispose();
    super.dispose();
  }

  Future<void> _pickImage(AppProvider app) async {
    final picker = ImagePicker();
    final picked = await picker.pickImage(source: ImageSource.gallery);
    if (picked != null) {
      app.db.addCustomInspirationImage(
        title: _titleCtrl.text.trim().isEmpty
            ? 'صورة من الجهاز'
            : _titleCtrl.text.trim(),
        imageUrl: picked.path,
        quote: _quoteCtrl.text.trim(),
      );
      app.playConfetti();
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();
    final cfg = app.inspirationConfig;
    final active = cfg.activeImage;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SwitchListTile(
          contentPadding: EdgeInsets.zero,
          value: cfg.enabled,
          activeColor: AppColors.cyan,
          title: const Text(
            'تفعيل اللوحة البصرية التحفيزية بالواجهات',
            style: TextStyle(
                fontSize: 12, fontWeight: FontWeight.bold, color: Colors.white),
          ),
          onChanged: (v) =>
              app.db.updateInspirationConfig(cfg.copyWith(enabled: v)),
        ),
        const SizedBox(height: 8),
        Center(
          child: Opacity(
            opacity: active.opacity.clamp(0.2, 1.0),
            child: SmartImage(
              source: active.imageUrl,
              width: 140,
              height: 140,
              borderRadius: BorderRadius.circular(active.vignette ? 70 : 18),
            ),
          ),
        ),
        const SizedBox(height: 10),
        Text(
          'الشفافية: ${(active.opacity * 100).round()}%',
          style: const TextStyle(fontSize: 11, color: Colors.white70),
        ),
        Slider(
          value: active.opacity,
          min: 0.25,
          max: 1.0,
          activeColor: AppColors.cyan,
          onChanged: (v) {
            final updated = cfg.images
                .map((img) =>
                    img.id == active.id ? img.copyWith(opacity: v) : img)
                .toList();
            app.db.updateInspirationConfig(cfg.copyWith(images: updated));
          },
        ),
        SwitchListTile(
          contentPadding: EdgeInsets.zero,
          value: active.vignette,
          activeColor: AppColors.cyan,
          title: const Text('تلاشي الحواف الدائري (Vignette)',
              style: TextStyle(fontSize: 11.5, color: Colors.white)),
          onChanged: (v) {
            final updated = cfg.images
                .map((img) =>
                    img.id == active.id ? img.copyWith(vignette: v) : img)
                .toList();
            app.db.updateInspirationConfig(cfg.copyWith(images: updated));
          },
        ),
        Wrap(
          spacing: 6,
          runSpacing: 6,
          children: [
            for (final anim in const ['float', 'pulse', 'none'])
              ChoiceChip(
                label: Text(
                  anim == 'float'
                      ? 'طفو ناعم'
                      : anim == 'pulse'
                          ? 'نبض'
                          : 'ثابت',
                  style: const TextStyle(fontSize: 10.5),
                ),
                selected: active.animationType == anim,
                onSelected: (_) {
                  final updated = cfg.images
                      .map((img) => img.id == active.id
                          ? img.copyWith(animationType: anim)
                          : img)
                      .toList();
                  app.db.updateInspirationConfig(cfg.copyWith(images: updated));
                },
              ),
          ],
        ),
        const SizedBox(height: 8),
        Wrap(
          spacing: 6,
          runSpacing: 6,
          children: [
            for (final glow in const ['cyan', 'gold', 'rose', 'none'])
              ChoiceChip(
                label: Text(
                  glow == 'cyan'
                      ? 'توهج سماوي'
                      : glow == 'gold'
                          ? 'ذهبي'
                          : glow == 'rose'
                              ? 'وردي'
                              : 'بدون هالة',
                  style: const TextStyle(fontSize: 10.5),
                ),
                selected: active.glowStyle == glow,
                onSelected: (_) {
                  final updated = cfg.images
                      .map((img) => img.id == active.id
                          ? img.copyWith(glowStyle: glow)
                          : img)
                      .toList();
                  app.db.updateInspirationConfig(cfg.copyWith(images: updated));
                },
              ),
          ],
        ),
        const Divider(color: Colors.white12, height: 22),
        TextField(
          controller: _titleCtrl,
          style: const TextStyle(color: Colors.white, fontSize: 12),
          decoration: const InputDecoration(
            labelText: 'عنوان التصميم الجديد',
            labelStyle: TextStyle(color: Colors.white60, fontSize: 11),
          ),
        ),
        TextField(
          controller: _urlCtrl,
          style: const TextStyle(color: Colors.white, fontSize: 12),
          decoration: const InputDecoration(
            labelText: 'رابط الصورة URL (أو اختر من الهاتف أدناه)',
            labelStyle: TextStyle(color: Colors.white60, fontSize: 11),
          ),
        ),
        TextField(
          controller: _quoteCtrl,
          style: const TextStyle(color: Colors.white, fontSize: 12),
          decoration: const InputDecoration(
            labelText: 'الحكمة التحفيزية المصاحبة',
            labelStyle: TextStyle(color: Colors.white60, fontSize: 11),
          ),
        ),
        const SizedBox(height: 10),
        Row(
          children: [
            Expanded(
              child: ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.cyan,
                  foregroundColor: const Color(0xFF020617),
                ),
                onPressed: () => _pickImage(app),
                icon: const Icon(Icons.photo_library_rounded, size: 17),
                label: const Text('رفع من الاستوديو',
                    style:
                        TextStyle(fontSize: 11.5, fontWeight: FontWeight.bold)),
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.indigo,
                  foregroundColor: Colors.white,
                ),
                onPressed: () {
                  if (_urlCtrl.text.trim().isNotEmpty) {
                    app.db.addCustomInspirationImage(
                      title: _titleCtrl.text.trim(),
                      imageUrl: _urlCtrl.text.trim(),
                      quote: _quoteCtrl.text.trim(),
                    );
                    app.playConfetti();
                    _urlCtrl.clear();
                    _titleCtrl.clear();
                    _quoteCtrl.clear();
                  }
                },
                icon: const Icon(Icons.add_link, size: 17),
                label: const Text('إضافة بالرابط',
                    style:
                        TextStyle(fontSize: 11.5, fontWeight: FontWeight.bold)),
              ),
            ),
          ],
        ),
      ],
    );
  }
}
