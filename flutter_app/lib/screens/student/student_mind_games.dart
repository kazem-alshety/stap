import 'dart:async';
import 'dart:math';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/app_provider.dart';
import '../../theme/app_theme.dart';

class _MemoryCardItem {
  final int id;
  final String emoji;
  bool isFlipped;
  bool isMatched;
  _MemoryCardItem({
    required this.id,
    required this.emoji,
    this.isFlipped = false,
    this.isMatched = false,
  });
}

class StudentMindGames extends StatefulWidget {
  const StudentMindGames({super.key});

  @override
  State<StudentMindGames> createState() => _StudentMindGamesState();
}

class _StudentMindGamesState extends State<StudentMindGames> {
  String _activeGame = 'memory'; // 'memory' | 'math' | 'riddles'

  // Game 1: Memory
  static const List<String> _icons = ['📐', '🔬', '🧪', '📚', '🌍', '🚀', '🎨', '⚡'];
  List<_MemoryCardItem> _cards = [];
  List<int> _flippedIds = [];
  int _moves = 0;
  int _matches = 0;

  // Game 2: Math
  int _num1 = 7;
  int _num2 = 8;
  String _op = '×';
  final _mathCtrl = TextEditingController();
  int _mathScore = 0;
  int _mathStreak = 0;
  int _mathTimeLeft = 20;
  bool _isMathActive = false;
  Timer? _mathTimer;
  final Random _rng = Random();

  // Game 3: Riddles
  final Map<int, bool> _revealedRiddles = {};
  static const List<Map<String, dynamic>> _riddles = [
    {
      'id': 1,
      'question': 'شيء يملك أسناناً كثيرة ولكنه لا يعض أبداً، فما هو؟',
      'hint': 'تستخدمه لتصفيف شعرك كل صباح.',
      'answer': 'المشط',
    },
    {
      'id': 2,
      'question': 'ما هو الشيء الذي كلما أخذت منه كبُر، وإذا أضفت إليه صغُر؟',
      'hint': 'يوجد في الأرض عند الحفر.',
      'answer': 'الحفرة',
    },
    {
      'id': 3,
      'question': 'ما هو العدد الذي إذا ضربته في نفسه وأضفت إليه خمسة أصبح الناتج 30؟',
      'hint': 'خمن عدداً مربعه 25.',
      'answer': 'العدد 5 (لأن 5 × 5 = 25 + 5 = 30)',
    },
  ];

  @override
  void initState() {
    super.initState();
    _initMemoryGame();
  }

  @override
  void dispose() {
    _mathTimer?.cancel();
    _mathCtrl.dispose();
    super.dispose();
  }

  void _initMemoryGame() {
    final pairs = [..._icons, ..._icons]..shuffle(_rng);
    setState(() {
      _cards = [
        for (var i = 0; i < pairs.length; i++)
          _MemoryCardItem(id: i, emoji: pairs[i]),
      ];
      _flippedIds = [];
      _moves = 0;
      _matches = 0;
    });
  }

  void _onCardTap(int id, AppProvider app) {
    if (_flippedIds.length == 2) return;
    final idx = _cards.indexWhere((c) => c.id == id);
    if (idx == -1 || _cards[idx].isFlipped || _cards[idx].isMatched) return;

    setState(() {
      _cards[idx].isFlipped = true;
      _flippedIds.add(id);
    });

    if (_flippedIds.length == 2) {
      _moves++;
      final c1 = _cards.firstWhere((c) => c.id == _flippedIds[0]);
      final c2 = _cards.firstWhere((c) => c.id == _flippedIds[1]);
      if (c1.emoji == c2.emoji) {
        Future.delayed(const Duration(milliseconds: 350), () {
          if (!mounted) return;
          setState(() {
            c1.isMatched = true;
            c2.isMatched = true;
            _flippedIds.clear();
            _matches++;
            if (_matches == _icons.length) {
              app.playConfetti();
            }
          });
        });
      } else {
        Future.delayed(const Duration(milliseconds: 800), () {
          if (!mounted) return;
          setState(() {
            c1.isFlipped = false;
            c2.isFlipped = false;
            _flippedIds.clear();
          });
        });
      }
    }
  }

  void _generateMathQuestion() {
    const ops = ['+', '-', '×'];
    final op = ops[_rng.nextInt(ops.length)];
    var n1 = _rng.nextInt(12) + 2;
    var n2 = _rng.nextInt(12) + 2;
    if (op == '-' && n1 < n2) {
      final t = n1;
      n1 = n2;
      n2 = t;
    }
    _num1 = n1;
    _num2 = n2;
    _op = op;
    _mathCtrl.clear();
  }

  void _startMathGame(AppProvider app) {
    _mathTimer?.cancel();
    setState(() {
      _mathScore = 0;
      _mathStreak = 0;
      _mathTimeLeft = 20;
      _isMathActive = true;
      _generateMathQuestion();
    });
    _mathTimer = Timer.periodic(const Duration(seconds: 1), (t) {
      if (!mounted) {
        t.cancel();
        return;
      }
      setState(() {
        if (_mathTimeLeft > 1) {
          _mathTimeLeft--;
        } else {
          _mathTimeLeft = 0;
          _isMathActive = false;
          t.cancel();
          app.playConfetti();
        }
      });
    });
  }

  void _submitMath() {
    if (!_isMathActive) return;
    final correct = _op == '+'
        ? _num1 + _num2
        : _op == '-'
            ? _num1 - _num2
            : _num1 * _num2;
    final val = int.tryParse(_mathCtrl.text.trim());
    setState(() {
      if (val == correct) {
        _mathScore += 10 + _mathStreak * 2;
        _mathStreak++;
        _generateMathQuestion();
      } else {
        _mathStreak = 0;
        _mathCtrl.clear();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppProvider>();

    return ListView(
      padding: const EdgeInsets.fromLTRB(12, 4, 12, 90),
      children: [
        GlassCard(
          padding: const EdgeInsets.all(14),
          gradientColors: [
            const Color(0xFF0F172A),
            const Color(0xFF451A03).withOpacity(0.9),
          ],
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'ألعاب تنعش العقل والذاكرة للطلبة 🧠✨',
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w900,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 3),
              const Text(
                'تنشيط الذاكرة، سرعة البديهة الحسابية، وألغاز الذكاء',
                style: TextStyle(fontSize: 11, color: Color(0xFFFDE68A)),
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  _GameTab(
                    label: 'الذاكرة البصرية',
                    active: _activeGame == 'memory',
                    onTap: () => setState(() => _activeGame = 'memory'),
                  ),
                  const SizedBox(width: 6),
                  _GameTab(
                    label: 'الحساب السريع',
                    active: _activeGame == 'math',
                    onTap: () => setState(() => _activeGame = 'math'),
                  ),
                  const SizedBox(width: 6),
                  _GameTab(
                    label: 'ألغاز الذكاء',
                    active: _activeGame == 'riddles',
                    onTap: () => setState(() => _activeGame = 'riddles'),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        if (_activeGame == 'memory')
          GlassCard(
            padding: const EdgeInsets.all(14),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'الحركات: $_moves • المطابقات: $_matches / ${_icons.length}',
                      style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: Color(0xFFFCD34D)),
                    ),
                    TextButton.icon(
                      onPressed: _initMemoryGame,
                      icon: const Icon(Icons.refresh, size: 16),
                      label:
                          const Text('إعادة البدء', style: TextStyle(fontSize: 11)),
                    ),
                  ],
                ),
                if (_matches == _icons.length)
                  Container(
                    margin: const EdgeInsets.only(bottom: 10),
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      color: AppColors.emerald.withOpacity(0.2),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: AppColors.emerald),
                    ),
                    child: Text(
                      'مبروك! أتممت اللعبة بـ $_moves حركة 🏆',
                      style: const TextStyle(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w900,
                          color: Colors.white),
                    ),
                  ),
                GridView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 4,
                    mainAxisSpacing: 8,
                    crossAxisSpacing: 8,
                  ),
                  itemCount: _cards.length,
                  itemBuilder: (_, i) {
                    final card = _cards[i];
                    return GestureDetector(
                      onTap: () => _onCardTap(card.id, app),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 220),
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(14),
                          color: card.isMatched
                              ? AppColors.emerald.withOpacity(0.25)
                              : card.isFlipped
                                  ? AppColors.amber.withOpacity(0.3)
                                  : Colors.white.withOpacity(0.1),
                          border: Border.all(
                            color: card.isMatched
                                ? AppColors.emerald
                                : card.isFlipped
                                    ? AppColors.amber
                                    : Colors.white24,
                          ),
                        ),
                        child: Center(
                          child: Text(
                            card.isFlipped || card.isMatched ? card.emoji : '❓',
                            style: const TextStyle(fontSize: 26),
                          ),
                        ),
                      ),
                    );
                  },
                ),
              ],
            ),
          ),
        if (_activeGame == 'math')
          GlassCard(
            padding: const EdgeInsets.all(18),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('🔥 الحماس: ${_mathStreak}x',
                        style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: Color(0xFFFCD34D))),
                    Text('⏱️ $_mathTimeLeft ث',
                        style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: Color(0xFF67E8F9))),
                    Text('🏆 النقاط: $_mathScore',
                        style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: Color(0xFF6EE7B7))),
                  ],
                ),
                const SizedBox(height: 18),
                if (!_isMathActive) ...[
                  const Text(
                    'أجب على أكبر عدد من العمليات الرياضية السريعة خلال 20 ثانية!',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 12, color: Colors.white70),
                  ),
                  if (_mathScore > 0)
                    Padding(
                      padding: const EdgeInsets.only(top: 10),
                      child: Text(
                        'مجموع نقاطك في الجولة السابقة: $_mathScore نقطة!',
                        style: const TextStyle(
                            fontSize: 13.5,
                            fontWeight: FontWeight.bold,
                            color: Color(0xFF6EE7B7)),
                      ),
                    ),
                  const SizedBox(height: 16),
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.amber,
                      foregroundColor: const Color(0xFF020617),
                      padding: const EdgeInsets.symmetric(
                          horizontal: 28, vertical: 12),
                    ),
                    onPressed: () => _startMathGame(app),
                    child: const Text('بدء التحدي الآن ⚡',
                        style: TextStyle(fontWeight: FontWeight.w900)),
                  ),
                ] else ...[
                  Directionality(
                    textDirection: TextDirection.ltr,
                    child: Text(
                      '$_num1 $_op $_num2 = ?',
                      style: const TextStyle(
                        fontSize: 34,
                        fontWeight: FontWeight.w900,
                        color: Colors.white,
                      ),
                    ),
                  ),
                  const SizedBox(height: 14),
                  TextField(
                    controller: _mathCtrl,
                    keyboardType: TextInputType.number,
                    textAlign: TextAlign.center,
                    autofocus: true,
                    onSubmitted: (_) => _submitMath(),
                    style: const TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                        color: Colors.white),
                    decoration: InputDecoration(
                      hintText: 'اكتب الإجابة...',
                      hintStyle: const TextStyle(color: Colors.white38),
                      filled: true,
                      fillColor: Colors.white.withOpacity(0.1),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.cyan,
                      foregroundColor: const Color(0xFF020617),
                      padding: const EdgeInsets.symmetric(
                          horizontal: 28, vertical: 12),
                    ),
                    onPressed: _submitMath,
                    child: const Text('تأكيد الإجابة',
                        style: TextStyle(fontWeight: FontWeight.w900)),
                  ),
                ],
              ],
            ),
          ),
        if (_activeGame == 'riddles')
          ...List.generate(_riddles.length, (idx) {
            final r = _riddles[idx];
            final rid = r['id'] as int;
            final revealed = _revealedRiddles[rid] ?? false;
            return Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: GlassCard(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('لغز رقم ${idx + 1}',
                            style: const TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.bold,
                                color: Color(0xFFA5B4FC))),
                        Text('💡 ${r['hint']}',
                            style: const TextStyle(
                                fontSize: 10.5, color: Color(0xFFFCD34D))),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text(r['question'] as String,
                        style: const TextStyle(
                            fontSize: 13.5,
                            fontWeight: FontWeight.w900,
                            color: Colors.white)),
                    const SizedBox(height: 10),
                    if (revealed)
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: AppColors.emerald.withOpacity(0.18),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppColors.emerald),
                        ),
                        child: Text(
                          'الإجابة الصحيحة: ${r['answer']}',
                          style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.bold,
                              color: Color(0xFF6EE7B7)),
                        ),
                      )
                    else
                      ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.white.withOpacity(0.12),
                          foregroundColor: Colors.white,
                        ),
                        onPressed: () {
                          setState(() => _revealedRiddles[rid] = true);
                          app.playConfetti();
                        },
                        child: const Text('كشف الحل والتحقق 🔍',
                            style: TextStyle(fontSize: 11.5)),
                      ),
                  ],
                ),
              ),
            );
          }),
      ],
    );
  }
}

class _GameTab extends StatelessWidget {
  final String label;
  final bool active;
  final VoidCallback onTap;
  const _GameTab(
      {required this.label, required this.active, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 8),
          decoration: BoxDecoration(
            color: active ? AppColors.amber : Colors.white.withOpacity(0.1),
            borderRadius: BorderRadius.circular(12),
          ),
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 10.5,
              fontWeight: FontWeight.w900,
              color: active ? const Color(0xFF020617) : Colors.white70,
            ),
          ),
        ),
      ),
    );
  }
}
