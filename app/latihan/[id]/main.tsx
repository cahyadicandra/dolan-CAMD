import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Petak } from '../../../src/components/ui/Petak';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../../src/constants/theme';
import {
  opsiDicoret,
  PILIHAN_KEYAKINAN,
  poinSoal,
  ringkasLatihan,
  type JawabanLatihan,
  type Keyakinan,
} from '../../../src/features/practice/mekanisme';
import { getQuestionsForModule } from '../../../src/features/practice/practiceQuestions';
import {
  getModuleProgress,
  saveModuleProgress,
  saveRetryResult,
} from '../../../src/features/practice/practiceStorage';
import { getPracticeModules } from '../../../src/services/homeService';
import type { AnswerKey } from '../../../src/types';
import { isJawabanBenar, kunciSebagaiArray } from '../../../src/utils/soal';

const WARNA: Record<AnswerKey, string> = {
  A: Palette.tileA,
  B: Palette.tileB,
  C: Palette.tileC,
  D: Palette.tileD,
};

/**
 * Mengerjakan latihan mandiri:
 * 1. pilih jawaban (boleh ganti)  2. pilih keyakinan  3. "Periksa jawaban"  4. lihat pembahasan, lanjut.
 * "Petunjuk" mencoret satu opsi salah; poin soal itu jadi setengah.
 */
export default function PracticePlayScreen() {
  const router = useRouter();
  const { id, retryIds } = useLocalSearchParams<{ id: string; retryIds?: string }>();
  const moduleId = id ?? '';
  const isRetry = Boolean(retryIds);

  const questions = useMemo(() => {
    const all = getQuestionsForModule(moduleId);
    if (retryIds) {
      const idSet = new Set(retryIds.split(','));
      const filtered = all.filter((q) => idSet.has(q.id));
      if (filtered.length > 0) return filtered;
    }
    return all;
  }, [moduleId, retryIds]);

  const [judul, setJudul] = useState('Latihan');
  const [index, setIndex] = useState(0);
  const [pilihan, setPilihan] = useState<AnswerKey | null>(null);
  const [keyakinan, setKeyakinan] = useState<Keyakinan | null>(null);
  const [petunjuk, setPetunjuk] = useState(false);
  const [diperiksa, setDiperiksa] = useState(false);
  const [jawaban, setJawaban] = useState<JawabanLatihan[]>([]);
  const [siap, setSiap] = useState(isRetry || !moduleId);
  const [submitting, setSubmitting] = useState(false);
  const mulaiRef = useRef(0);

  useEffect(() => {
    let aktif = true;
    mulaiRef.current = Date.now();

    getPracticeModules()
      .then((mods) => {
        if (!aktif) return;
        const m = mods.find((x) => x.id === moduleId);
        if (m) setJudul(m.title);
      })
      .catch(() => {});

    // Pulihkan progres jika siswa memilih "Lanjutkan dari soal N" (bukan mode retry)
    if (!isRetry && moduleId) {
      getModuleProgress(moduleId)
        .then((saved) => {
          if (!aktif) return;
          if (
            saved &&
            saved.status === 'lanjutkan' &&
            saved.draftJawaban &&
            saved.draftJawaban.length > 0 &&
            saved.draftJawaban.length < questions.length
          ) {
            setJawaban(saved.draftJawaban);
            setIndex(saved.draftJawaban.length);
          }
          setSiap(true);
        })
        .catch(() => {
          if (aktif) setSiap(true);
        });
    }

    return () => {
      aktif = false;
    };
  }, [moduleId, isRetry, questions.length]);

  const soal = questions[index];
  const terakhir = index === questions.length - 1;
  const coret = soal ? opsiDicoret(soal) : null;
  const kunci = soal ? kunciSebagaiArray(soal.correctKey) : [];
  const benar = diperiksa && isJawabanBenar(soal?.correctKey, pilihan);
  const siapPeriksa = !!pilihan && !!keyakinan && !diperiksa;

  const periksa = async () => {
    if (!soal || !pilihan || !keyakinan || diperiksa) return;
    const ok = isJawabanBenar(soal.correctKey, pilihan);
    const rec: JawabanLatihan = {
      questionId: soal.id,
      nomor: index + 1,
      opsi: pilihan,
      benar: ok,
      keyakinan,
      pakaiPetunjuk: petunjuk,
      poin: poinSoal(ok, soal.levelBloom, petunjuk),
      level: soal.levelBloom,
      detik: Math.max(1, Math.round((Date.now() - mulaiRef.current) / 1000)),
    };
    const next = [...jawaban, rec];
    setJawaban(next);
    setDiperiksa(true);

    // Mode ulangi soal salah tidak menimpa progres & totalQuestions modul utama
    if (!isRetry) {
      const selesaiSemua = next.length >= questions.length;
      await saveModuleProgress({
        moduleId,
        completedQuestions: next.length,
        totalQuestions: questions.length,
        status: selesaiSemua ? 'selesai' : 'lanjutkan',
        bestScore: 0,
        draftJawaban: selesaiSemua ? undefined : next,
      });
    }
  };

  const lanjut = async () => {
    if (submitting) return;
    if (!terakhir) {
      setIndex((i) => i + 1);
      setPilihan(null);
      setKeyakinan(null);
      setPetunjuk(false);
      setDiperiksa(false);
      mulaiRef.current = Date.now();
      return;
    }
    setSubmitting(true);
    try {
      const r = ringkasLatihan(jawaban);
      const salah = questions.filter((q) => jawaban.find((j) => j.questionId === q.id && !j.benar));
      const summary = {
        moduleId,
        score: r.skor,
        correctCount: r.benar,
        totalCount: r.total,
        accuracyPercent: r.skor,
        avgTimeSeconds: r.total ? Math.round(r.detik / r.total) : 0,
        answers: [],
        wrongQuestions: salah,
        completedAt: new Date().toISOString(),
        jawaban,
        soal: questions,
        poin: r.poin,
        judul,
        isRetry,
      };
      if (isRetry) {
        await saveRetryResult(moduleId, summary);
      } else {
        await saveModuleProgress({
          moduleId,
          completedQuestions: questions.length,
          totalQuestions: questions.length,
          status: 'selesai',
          bestScore: r.skor,
          draftJawaban: undefined,
          lastResult: summary,
        });
      }
      router.replace(`/latihan/${moduleId}/hasil` as never);
    } finally {
      setSubmitting(false);
    }
  };

  if (!siap) return null;

  if (!soal) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <StatusBar style="light" />
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={10} style={styles.back} accessibilityLabel="Kembali">
            <Ionicons name="chevron-back" size={22} color={Colors.textPrimary} />
          </Pressable>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: Spacing.md }}>
          <Text style={styles.question}>Soal latihan tidak ditemukan.</Text>
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <Text style={styles.verdictPoin}>← Kembali</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const statusSegmen = (i: number) => {
    const j = jawaban[i];
    if (j) return j.benar ? Colors.success : Colors.danger;
    if (i === index) return Colors.primary;
    return 'rgba(255,255,255,0.1)';
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar style="light" />

      {/* Header: kembali, judul, nomor & level */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.back} accessibilityLabel="Kembali">
          <Ionicons name="chevron-back" size={22} color={Colors.textPrimary} />
        </Pressable>
        <View style={styles.headerBody}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {judul}
          </Text>
          <Text style={styles.headerMeta}>
            Soal {index + 1} dari {questions.length} · level {soal.levelBloom ?? 'C2'}
          </Text>
        </View>
      </View>
      <View style={styles.segments}>
        {questions.map((q, i) => (
          <View key={q.id} style={[styles.segment, { backgroundColor: statusSegmen(i) }]} />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.question}>{soal.question}</Text>

        <View style={styles.options}>
          {soal.options.map((opt) => {
            const dicoret = petunjuk && coret === opt.key;
            const dipilih = pilihan === opt.key;
            const kunciIni = kunci.includes(opt.key);
            const redup = dicoret || (diperiksa && !kunciIni && !dipilih);
            return (
              <Pressable
                key={opt.key}
                disabled={diperiksa || dicoret}
                onPress={() => setPilihan(opt.key)}
                style={({ pressed }) => [redup && styles.dim, pressed && styles.pressed]}
                accessibilityRole="radio"
                accessibilityState={{ selected: dipilih, disabled: diperiksa || dicoret }}
                accessibilityLabel={`Opsi ${opt.key}: ${opt.label}${dicoret ? ', dicoret petunjuk' : ''}`}
              >
                <Petak color={WARNA[opt.key]} radius={16} depth={5} style={styles.option}>
                  {(!diperiksa && dipilih) || (diperiksa && kunciIni) ? (
                    <View
                      pointerEvents="none"
                      style={[styles.ring, diperiksa && kunciIni && styles.ringCorrect]}
                    />
                  ) : null}
                  <View style={[styles.keyBox, dipilih && styles.keyBoxPicked]}>
                    <Text style={[styles.key, dipilih && styles.keyPicked]}>{opt.key}</Text>
                  </View>
                  <Text style={[styles.optionLabel, dicoret && styles.struck]}>{opt.label}</Text>
                  {diperiksa && kunciIni ? <Ionicons name="checkmark" size={22} color={Palette.ink} /> : null}
                  {diperiksa && dipilih && !kunciIni ? <Ionicons name="close" size={22} color={Palette.ink} /> : null}
                </Petak>
              </Pressable>
            );
          })}
        </View>

        {!diperiksa ? (
          <View style={styles.confidence}>
            <Text style={styles.confidenceLabel}>Seberapa yakin dengan jawabanmu?</Text>
            <View style={styles.confidenceRow}>
              {PILIHAN_KEYAKINAN.map((k) => {
                const aktif = keyakinan === k.value;
                return (
                  <Pressable
                    key={k.value}
                    onPress={() => setKeyakinan(k.value)}
                    style={[styles.confBtn, aktif && styles.confBtnActive]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: aktif }}
                  >
                    <Text style={[styles.confText, aktif && styles.confTextActive]}>{k.label}</Text>
                  </Pressable>
                );
              })}
            </View>
            {petunjuk ? (
              <Text style={styles.hintNote}>Petunjuk dipakai: satu opsi salah dicoret, poin soal ini jadi setengah.</Text>
            ) : null}
          </View>
        ) : (
          <View style={styles.feedback}>
            <View style={styles.verdictRow}>
              <Text style={[styles.verdict, { color: benar ? Colors.success : Colors.danger }]}>
                {benar ? 'Benar.' : 'Belum tepat.'}
              </Text>
              <Text style={styles.verdictPoin}>+{jawaban[jawaban.length - 1]?.poin ?? 0} poin</Text>
            </View>
            {soal.explanation ? (
              <View style={styles.explain}>
                <Text style={styles.explainLabel}>Pembahasan</Text>
                <Text style={styles.explainText}>{soal.explanation}</Text>
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {!diperiksa ? (
          <>
            <Pressable
              onPress={() => {
                setPetunjuk(true);
                if (pilihan && pilihan === coret) {
                  setPilihan(null);
                }
              }}
              disabled={!coret || petunjuk}
              style={[styles.hintBtn, (!coret || petunjuk) && styles.disabled]}
              accessibilityLabel="Petunjuk, mencoret satu opsi salah, poin jadi setengah"
            >
              <Text style={styles.hintText}>Petunjuk</Text>
              <Text style={styles.hintSub}>½ poin</Text>
            </Pressable>
            <Pressable
              onPress={periksa}
              disabled={!siapPeriksa}
              style={({ pressed }) => [styles.checkBtn, !siapPeriksa && styles.disabled, pressed && siapPeriksa && styles.pressed]}
            >
              <Text style={styles.checkText}>
                {!pilihan ? 'Pilih jawaban' : !keyakinan ? 'Pilih keyakinan' : 'Periksa jawaban'}
              </Text>
            </Pressable>
          </>
        ) : (
          <Pressable
            onPress={lanjut}
            disabled={submitting}
            style={({ pressed }) => [styles.checkBtn, submitting && styles.disabled, pressed && styles.pressed]}
          >
            <Text style={styles.checkText}>{terakhir ? 'Lihat hasil' : 'Soal berikutnya'}</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const INK = Palette.ink;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  back: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBody: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  headerMeta: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  segments: {
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
  },
  segment: {
    flex: 1,
    height: 5,
    borderRadius: 3,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xl,
    gap: Spacing.xl,
  },
  question: {
    fontFamily: Fonts.display,
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.5,
    color: Colors.textPrimary,
  },
  options: {
    gap: Spacing.sm,
  },
  dim: {
    opacity: 0.3,
  },
  pressed: {
    transform: [{ translateY: 2 }],
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 60,
  },
  ring: {
    ...StyleSheet.absoluteFill,
    borderRadius: 16,
    borderWidth: 4,
    borderColor: INK,
  },
  ringCorrect: {
    borderColor: Palette.text,
  },
  keyBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(18, 15, 43, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyBoxPicked: {
    backgroundColor: INK,
  },
  key: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: INK,
  },
  keyPicked: {
    color: Palette.text,
  },
  optionLabel: {
    flex: 1,
    fontFamily: Fonts.bodyExtra,
    fontSize: 16,
    color: INK,
  },
  struck: {
    textDecorationLine: 'line-through',
  },
  confidence: {
    gap: Spacing.sm,
  },
  confidenceLabel: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  confidenceRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  confBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
  },
  confBtnActive: {
    backgroundColor: Colors.textPrimary,
    borderColor: Colors.textPrimary,
  },
  confText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  confTextActive: {
    color: INK,
  },
  hintNote: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.warning,
  },
  feedback: {
    gap: Spacing.lg,
  },
  verdictRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  verdict: {
    fontFamily: Fonts.display,
    fontSize: 28,
    letterSpacing: -0.6,
  },
  verdictPoin: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.primary,
  },
  explain: {
    gap: Spacing.sm,
    paddingLeft: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  explainLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.textMuted,
  },
  explainText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  footer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  hintBtn: {
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  hintSub: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: Colors.textMuted,
  },
  checkBtn: {
    flex: 1,
    minHeight: 54,
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.18)',
  },
  checkText: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 16,
    color: Colors.onPrimary,
  },
  disabled: {
    opacity: 0.4,
  },
});
