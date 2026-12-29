using System.Text;
using System.Text.RegularExpressions;

namespace BlinkDive;

internal static class ActionReview
{
    private static readonly HashSet<string> Sensitive = new(StringComparer.OrdinalIgnoreCase)
    {
        "delete", "send", "pay", "purchase", "erase", "shred", "buy", "submit",
        "transfer", "publish", "remove", "subscribe", "checkout"
    };

    // These words are only sensitive together. Order history, Payment methods
    // and Empty folder are ordinary labels.
    private static readonly Regex SensitivePhrase = new(
        @"\b(?:(?:place|confirm|complete) (?:(?:your|my|the|an?) )?(?:order|payment)|order now|" +
        @"empty (?:the )?(?:trash|(?:recycle )?bin))\b",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);

    private static readonly string[] SensitivePrefixes =
    [
        "刪除", "删除", "傳送", "发送", "發送", "送出", "付款", "支付", "購買", "购买",
        "提交", "轉帳", "转账", "發佈", "发布", "移除", "訂閱", "订阅",
        "寄出", "轉賬", "转帐", "發布", "下單", "下单", "確認訂單", "确认订单",
        "結帳", "結賬", "结账", "结帐", "結算", "结算", "買單", "买单", "清空", "清理資源回收筒"
    ];

    // Chinese buttons often put an icon glyph, a place (从云端删除), a first
    // action (保存并发布) or another word (确认支付, 全部删除) before the sensitive
    // one. Skip only these openings: 已发送, 最近删除 and a title that mentions
    // 发布 stay ordinary.
    private static readonly Regex SensitiveChinese = new(
        @"^[\p{S}\p{C}\p{M}]*(?:[从從].{1,10}?(?=[删刪移]除)|.{1,8}?[并並])?" +
        "(?:确认|確認|确定|確定|立即|立刻|马上|馬上|直接|快速|继续|繼續|完成|重新|重试|重試|仍要|仍然|" +
        "前往|去|全部|批量|批次|永久|彻底|徹底|强制|強制|一键|一鍵|免密)*" +
        $"(?:{string.Join('|', SensitivePrefixes)})", RegexOptions.CultureInvariant);

    // UI labels can carry an accelerator (&Send), an ellipsis, a keyboard
    // shortcut, a recipient, or an amount. Don't match unrelated words like Sender.
    internal static bool Required(string label)
    {
        var visible = label.Replace("&", "");
        try { visible = visible.Normalize(NormalizationForm.FormKC); }
        catch (ArgumentException) { return true; }
        var key = Regex.Replace(visible, @"\s+", "").TrimEnd('.', '!', '?', '…');
        if (SensitiveChinese.IsMatch(key)) return true;
        if (Sensitive.Contains(key) || key.StartsWith("delete", StringComparison.OrdinalIgnoreCase)
            || key.StartsWith("erase", StringComparison.OrdinalIgnoreCase)) return true;
        var words = Regex.Split(Regex.Replace(visible, @"([a-z])([A-Z])", "$1 $2"), @"[^\p{L}]+");
        return words.Any(Sensitive.Contains) || SensitivePhrase.IsMatch(string.Join(' ', words));
    }
}

// A local utterance authorizes interruption listening on exactly its own
// proposal, never on a later edited, paired, typed or remote command.
internal sealed class LocalVoiceIntent
{
    private bool pending;
    internal void Replace(bool dictatedLocally) => pending = dictatedLocally;
    internal bool Take(bool fromPhone)
    {
        var allowed = pending && !fromPhone;
        pending = false;
        return allowed;
    }
}
