using System.Windows;
using Xunit;

namespace BlinkDive.Tests;

public class AppLauncherTests
{
    // Mirrors the built-in entry without requiring calc.exe on the test machine.
    private static readonly AppResolution Calculator =
        new("CalculatorApp", "calc.exe", ["Calculator", "计算器", "計算機"], DisplayName: "Calculator");

    private static WindowSummary Window(string process, string title) =>
        new(1, 10, process, title, Rect.Empty, false, false);

    [Theory]
    [InlineData("Calculator")]
    [InlineData("计算器")]
    [InlineData("計算機")]
    public void LaunchRecognizesANewPackagedAppFrameByItsExactTitle(string title) =>
        Assert.True(AppLauncher.IsLaunchedWindow(Window("ApplicationFrameHost", title), Calculator, isNew: true));

    [Theory]
    [InlineData("ApplicationFrameHost", "计算器", false)] // Open before this launch.
    [InlineData("ApplicationFrameHost", "设置", true)] // Another packaged app.
    [InlineData("ApplicationFrameHost", "Calculator Plus", true)]
    [InlineData("ApplicationFrameHost", "", true)]
    [InlineData("chrome", "Calculator", true)] // A page with the same name.
    [InlineData("notepad", "计算器", true)] // A document with the same name.
    public void LaunchIgnoresWindowsThatOnlyResembleThePackagedApp(string process, string title, bool isNew) =>
        Assert.False(AppLauncher.IsLaunchedWindow(Window(process, title), Calculator, isNew));

    [Fact]
    public void LaunchStillMatchesTheAppProcessAndNewShellWindowTitles()
    {
        Assert.True(AppLauncher.IsLaunchedWindow(Window("CalculatorApp", "Other"), Calculator, isNew: false));

        var shell = new AppResolution("WeChat", "WeChat.lnk", ["WeChat", "微信"], UseShellExecute: true);
        Assert.True(AppLauncher.IsLaunchedWindow(Window("Weixin", "微信"), shell, isNew: true));
        Assert.False(AppLauncher.IsLaunchedWindow(Window("Weixin", "微信"), shell, isNew: false));
    }
}
