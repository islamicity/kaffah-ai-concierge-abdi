import { getTopicCategoryLabel } from '../data/kaffahKnowledge';
import { ConversationTurn } from '../types/concierge';

function formatModeLabel(mode: ConversationTurn['mode']): string {
  if (mode === 'thread') return 'Utas Ringkas (Thread)';
  if (mode === 'refine') return 'Tinjau & Sempurnakan Draf';
  return 'Balasan Tunggal';
}

export function buildConversationMarkdown(turns: ConversationTurn[]): string {
  const now = new Date();
  const formattedDate = now.toLocaleString('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
  });

  const lines: string[] = [
    '# Arsip Percakapan & Draf Mastodon — Kaffah AI Concierge',
    '',
    `- **Diekspor pada:** ${formattedDate}`,
    `- **Jumlah sesi:** ${turns.length}`,
    '',
    '---',
    '',
  ];

  turns.forEach((turn, idx) => {
    lines.push(`## ${idx + 1}. ${formatModeLabel(turn.mode)} (${turn.timestamp})`);
    lines.push(`- **Kategori:** ${getTopicCategoryLabel(turn.category)}`);
    if (turn.replyHandle) {
      lines.push(`- **Membalas akun:** ${turn.replyHandle}`);
    }
    lines.push('');
    lines.push('### Masukan / Pertanyaan');
    lines.push('');
    lines.push(turn.userPrompt);
    lines.push('');

    if (turn.response) {
      const res = turn.response;
      lines.push('### Draf Balasan Mastodon');
      lines.push('');

      if (res.posts.length > 1) {
        res.posts.forEach((post, postIdx) => {
          lines.push(
            `#### Bagian ${postIdx + 1}/${res.posts.length} (${post.length} / 480 karakter)`
          );
          lines.push('');
          lines.push(post);
          lines.push('');
        });
      } else if (res.posts.length === 1) {
        lines.push(`*Panjang: ${res.posts[0].length} / 480 karakter*`);
        lines.push('');
        lines.push(res.posts[0]);
        lines.push('');
      }

      lines.push('### Ringkasan Adab & Nuansa');
      lines.push('');
      lines.push(`- **Prinsip Islamicity Kaffah:** ${res.pillarsApplied.join(', ')}`);
      lines.push(`- **Sentimen Pesan:** ${res.messageSentiment || 'Santun'} — ${res.sentimentSummary || ''}`);
      lines.push(`- **Bahasa:** ${res.detectedLanguage}`);
      lines.push(`- **Catatan Adab:** ${res.adabNote}`);

      if (res.needsScholarlyReferral) {
        lines.push(
          '- **Rujukan Ulama / Pakar:** Topik ini menyentuh hukum fikih spesifik atau keputusan krusial; draf di atas adalah prinsip umum dan bukan fatwa mengikat.'
        );
      }

      if (res.clarifyingQuestion) {
        lines.push(`- **Pertanyaan Klarifikasi:** ${res.clarifyingQuestion}`);
      }
      lines.push('');
    } else if (turn.error) {
      lines.push(`> Catatan kendala: ${turn.error}`);
      lines.push('');
    }

    lines.push('---');
    lines.push('');
  });

  return lines.join('\n').trim() + '\n';
}

export function downloadMarkdownArchive(turns: ConversationTurn[]): string {
  const markdown = buildConversationMarkdown(turns);
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `kaffah-concierge-arsip-${dateStamp}.md`;

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);

  return filename;
}
