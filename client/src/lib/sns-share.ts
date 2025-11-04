/**
 * SNS共有ユーティリティ
 */

export interface ShareData {
  zodiac: string;
  color: string;
  weather: string;
  intensity: string;
  message: string;
  dateKey: string;
}

/**
 * 共有用のテキストを生成
 */
export function generateShareText(data: ShareData): string {
  return `【今日のボヌール】\n\n星座：${data.zodiac}\n気分の色：${data.color}\n天気：${data.weather}\n強さ：${data.intensity}\n\n${data.message}\n\n#ボヌール占い #${data.zodiac} #占い`;
}

/**
 * Xに共有
 */
export function shareToTwitter(data: ShareData, pageUrl: string): void {
  const text = generateShareText(data);
  const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(pageUrl)}`;
  window.open(url, '_blank', 'width=600,height=400');
}

/**
 * Threadsに共有
 */
export function shareToThreads(data: ShareData, pageUrl: string): void {
  const text = generateShareText(data);
  // Threadsは公式APIが限定的なため、テキストコピーと案内を提供
  navigator.clipboard.writeText(text);
  alert('テキストをコピーしました。Threadsアプリで貼り付けてください。');
}

/**
 * Instagramストーリーズに共有（テキスト）
 */
export function shareToInstagram(data: ShareData): void {
  const text = generateShareText(data);
  navigator.clipboard.writeText(text);
  alert('テキストをコピーしました。Instagramのストーリーズで貼り付けてください。');
}

/**
 * LINEに共有
 */
export function shareToLine(data: ShareData, pageUrl: string): void {
  const text = generateShareText(data);
  const url = `https://line.me/R/msg/text/${encodeURIComponent(text + '\n\n' + pageUrl)}`;
  window.open(url, '_blank');
}

/**
 * メールで共有
 */
export function shareByEmail(data: ShareData, pageUrl: string): void {
  const subject = `今日のボヌール - ${data.zodiac}`;
  const body = `${generateShareText(data)}\n\n${pageUrl}`;
  const url = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = url;
}

/**
 * テキストをコピー
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
}
