package com.elitechess.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

object EliteColors {
    val BgCanvas = Color(0xFF0B0B0E)
    val BgSurface = Color(0xFF131317)
    val BgElevated = Color(0xFF1A1A20)
    val BgNav = Color(0xFF0F0F13)
    val BgInset = Color(0xFF191820)

    val BorderSubtle = Color(0xFF26252D)
    val BorderStrong = Color(0xFF34323D)
    val BorderDashed = Color(0xFF3B3844)

    val RoseLight = Color(0xFFB63643)
    val RosePrimary = Color(0xFFAD303C)
    val RoseDeep = Color(0xFF9E2834)
    val RoseBevel = Color(0xFF741B25)
    val RoseAccent = Color(0xFFF06B78)
    val RoseBorderActive = Color(0xFFC93D4C)
    val RoseSoftBg = Color(0x24AD303C)
    val RoseSelectedCard = Color(0xFF1D1216)

    val BlushHeader = Color(0xFFF5D8DC)
    val BlushHalo = Color(0xFFFCEBED)
    val BlushInk = Color(0xFF220B0F)
    val BlushMuted = Color(0xFF5E2831)
    val BlushSlotBg = Color(0xFFFFF4F5)
    val BlushSlotBorder = Color(0xFFDFB9BF)
    val BlushSlotBevel = Color(0xFFCAA0A7)

    val BoardLight = Color(0xFFF5EFF0)
    val BoardDark = Color(0xFFAD303C)
    val HighlightYellow = Color(0xFFF2D64B)
    val HighlightGreen = Color(0xFF22C55E)

    val TextPrimary = Color(0xFFF6F2F3)
    val TextSecondary = Color(0xFFA6A0A8)
    val TextMuted = Color(0xFF706B74)

    val Success = Color(0xFF4ADE80)
    val SuccessDark = Color(0xFF173A22)
    val SuccessBorder = Color(0xFF2C5B37)
    val Danger = Color(0xFFF87171)
    val DangerDark = Color(0xFF36151B)
    val Warning = Color(0xFFFBBF24)
}

private val DarkPalette = darkColorScheme(
    primary = EliteColors.RosePrimary,
    onPrimary = Color.White,
    secondary = EliteColors.RoseAccent,
    onSecondary = Color.White,
    background = EliteColors.BgCanvas,
    onBackground = EliteColors.TextPrimary,
    surface = EliteColors.BgSurface,
    onSurface = EliteColors.TextPrimary,
    surfaceVariant = EliteColors.BgElevated,
    onSurfaceVariant = EliteColors.TextSecondary,
    outline = EliteColors.BorderSubtle,
    error = EliteColors.Danger
)

val DisplayFont = FontFamily.SansSerif
val MonoFont = FontFamily.Monospace

private val EliteTypography = Typography(
    headlineLarge = TextStyle(
        fontFamily = DisplayFont,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 26.sp,
        letterSpacing = (-0.5).sp,
        color = EliteColors.TextPrimary
    ),
    headlineMedium = TextStyle(
        fontFamily = DisplayFont,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 20.sp,
        letterSpacing = (-0.3).sp,
        color = EliteColors.TextPrimary
    ),
    titleLarge = TextStyle(
        fontFamily = DisplayFont,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 18.sp,
        color = EliteColors.TextPrimary
    ),
    titleMedium = TextStyle(
        fontFamily = DisplayFont,
        fontWeight = FontWeight.Bold,
        fontSize = 15.sp,
        color = EliteColors.TextPrimary
    ),
    bodyMedium = TextStyle(
        fontFamily = DisplayFont,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp,
        color = EliteColors.TextSecondary
    ),
    bodySmall = TextStyle(
        fontFamily = DisplayFont,
        fontWeight = FontWeight.Medium,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        color = EliteColors.TextSecondary
    ),
    labelSmall = TextStyle(
        fontFamily = DisplayFont,
        fontWeight = FontWeight.Bold,
        fontSize = 11.sp,
        color = EliteColors.TextMuted
    )
)

@Composable
fun EliteChessTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = DarkPalette,
        typography = EliteTypography,
        content = content
    )
}
