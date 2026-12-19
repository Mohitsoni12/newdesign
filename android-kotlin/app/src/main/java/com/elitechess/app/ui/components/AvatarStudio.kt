package com.elitechess.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.itemsIndexed
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Shuffle
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.elitechess.app.data.AvatarConfig
import com.elitechess.app.ui.theme.DisplayFont
import com.elitechess.app.ui.theme.EliteColors
import kotlin.random.Random

object AvatarPalettes {
    val skin = listOf(0xFFFDE2D2, 0xFFF3C9AE, 0xFFE4AC84, 0xFFC6865A, 0xFF9A5F3D, 0xFF6B3E26)
    val eyes = listOf(0xFF231F22, 0xFF5C3724, 0xFF8B5E34, 0xFFB87A2B, 0xFF4A7C59, 0xFF43689B, 0xFF9E2834)
    val hair = listOf(0xFF1F1E24, 0xFF4A2E20, 0xFF7A482B, 0xFFB56233, 0xFFD9A557, 0xFFAD303C, 0xFF5B4B8A, 0xFFE4DFE5)
    val accent = listOf(0xFFC93D4C, 0xFF24232B, 0xFF3A6EA5, 0xFF2E7D5B, 0xFF8E44AD, 0xFFD48B2A, 0xFFE8E2E4)
    val backgrounds = listOf(
        0xFFF5D8DC, 0xFFFDE6C4, 0xFFF8CFC0, 0xFFF5B7C6, 0xFFE6C7F5,
        0xFFC9D9F8, 0xFFC5ECE4, 0xFFD6EDC2, 0xFFF7EBA8, 0xFFF2C4A0,
        0xFFE598A5, 0xFFB997E3, 0xFF8DB9E8, 0xFF88D1BE, 0xFFA5D18E,
        0xFFDFBA74, 0xFFC93D4C, 0xFF52386E, 0xFF294A6B, 0xFF222129
    )
}

private fun darken(color: Color, factor: Float = 0.84f): Color = Color(
    red = (color.red * factor).coerceIn(0f, 1f),
    green = (color.green * factor).coerceIn(0f, 1f),
    blue = (color.blue * factor).coerceIn(0f, 1f),
    alpha = color.alpha
)

@Composable
fun AvatarRenderer(
    config: AvatarConfig,
    modifier: Modifier = Modifier,
    showBg: Boolean = false,
    showHalo: Boolean = false
) {
    Canvas(modifier = modifier) {
        val w = size.width
        val h = size.height
        val sx = w / 200f
        val sy = h / 200f

        fun pt(x: Float, y: Float) = Offset(x * sx, y * sy)
        fun sz(cw: Float, ch: Float) = Size(cw * sx, ch * sy)

        val skin = Color(config.skinHex)
        val skinShadow = darken(skin, 0.86f)
        val hair = Color(config.hairHex)
        val clothes = Color(config.clothesHex)
        val clothesShadow = darken(clothes, 0.80f)
        val eyeColor = Color(config.eyeHex)
        val glassColor = Color(config.glassesHex)
        val headAcc = Color(config.headwearHex)
        val headAccShadow = darken(headAcc, 0.82f)

        if (showBg) {
            drawRect(color = Color(config.bgHex))
        }
        if (showHalo) {
            drawCircle(color = Color.White.copy(alpha = 0.28f), radius = 76f * sx, center = pt(100f, 106f))
        }

        // Back hair
        when (config.hairStyle) {
            2 -> { // High bun
                drawCircle(color = hair, radius = 22f * sx, center = pt(100f, 40f))
                drawOval(color = headAcc, topLeft = pt(82f, 48f), size = sz(36f, 12f))
                drawOval(color = hair, topLeft = pt(56f, 58f), size = sz(88f, 84f))
            }
            4 -> { // Long flowing waves
                drawRoundRect(color = hair, topLeft = pt(50f, 52f), size = sz(100f, 114f), cornerRadius = CornerRadius(44f * sx, 44f * sy))
            }
            5 -> { // Twin tails
                drawOval(color = hair, topLeft = pt(34f, 84f), size = sz(28f, 68f))
                drawOval(color = hair, topLeft = pt(138f, 84f), size = sz(28f, 68f))
                drawCircle(color = headAcc, radius = 6f * sx, center = pt(56f, 86f))
                drawCircle(color = headAcc, radius = 6f * sx, center = pt(144f, 86f))
                drawOval(color = hair, topLeft = pt(56f, 54f), size = sz(88f, 70f))
            }
            9 -> { // Sleek bob
                drawRoundRect(color = hair, topLeft = pt(54f, 54f), size = sz(92f, 92f), cornerRadius = CornerRadius(38f * sx, 38f * sy))
            }
            else -> {
                drawOval(color = hair, topLeft = pt(57f, 54f), size = sz(86f, 68f))
            }
        }

        // Body / Shoulders + Neck
        val shoulderHalf = listOf(42f, 49f, 55f, 52f, 60f).getOrElse(config.bodyStyle) { 49f }
        val shoulderTop = listOf(148f, 144f, 142f, 145f, 140f).getOrElse(config.bodyStyle) { 144f }
        drawRoundRect(color = skinShadow, topLeft = pt(88f, 132f), size = sz(24f, 24f), cornerRadius = CornerRadius(10f * sx, 10f * sy))
        drawRoundRect(color = skin, topLeft = pt(89f, 130f), size = sz(22f, 20f), cornerRadius = CornerRadius(9f * sx, 9f * sy))

        val torsoPath = Path().apply {
            moveTo((100f - shoulderHalf) * sx, 200f * sy)
            lineTo((100f - shoulderHalf + 6f) * sx, (shoulderTop + 14f) * sy)
            quadraticTo((100f - shoulderHalf + 12f) * sx, shoulderTop * sy, 84f * sx, shoulderTop * sy)
            lineTo(116f * sx, shoulderTop * sy)
            quadraticTo((100f + shoulderHalf - 12f) * sx, shoulderTop * sy, (100f + shoulderHalf - 6f) * sx, (shoulderTop + 14f) * sy)
            lineTo((100f + shoulderHalf) * sx, 200f * sy)
            close()
        }
        drawPath(torsoPath, color = clothes)

        // Outfit details
        when (config.clothesStyle) {
            0 -> {
                val collar = Path().apply {
                    moveTo(82f * sx, 145f * sy)
                    quadraticTo(100f * sx, 162f * sy, 118f * sx, 145f * sy)
                }
                drawPath(collar, color = clothesShadow, style = Stroke(width = 5f * sx, cap = StrokeCap.Round))
            }
            1 -> { // Hoodie with drawstrings
                drawOval(color = clothesShadow, topLeft = pt(76f, 142f), size = sz(48f, 18f))
                drawLine(color = Color(0xFFFFF6F7), start = pt(88f, 158f), end = pt(88f, 184f), strokeWidth = 3.2f * sx, cap = StrokeCap.Round)
                drawLine(color = Color(0xFFFFF6F7), start = pt(112f, 158f), end = pt(112f, 184f), strokeWidth = 3.2f * sx, cap = StrokeCap.Round)
            }
            2 -> { // Academy Blazer + Tie
                val shirt = Path().apply {
                    moveTo(84f * sx, 144f * sy)
                    lineTo(100f * sx, 178f * sy)
                    lineTo(116f * sx, 144f * sy)
                    close()
                }
                drawPath(shirt, color = Color(0xFFFFF8F8))
                val tie = Path().apply {
                    moveTo(96f * sx, 148f * sy)
                    lineTo(104f * sx, 148f * sy)
                    lineTo(103f * sx, 174f * sy)
                    lineTo(100f * sx, 180f * sy)
                    lineTo(97f * sx, 174f * sy)
                    close()
                }
                drawPath(tie, color = Color(0xFFAD303C))
            }
            else -> { // Turtleneck
                drawRoundRect(color = clothesShadow, topLeft = pt(82f, 138f), size = sz(36f, 18f), cornerRadius = CornerRadius(8f * sx, 8f * sy))
            }
        }

        // Ears
        drawCircle(color = skin, radius = 10f * sx, center = pt(62f, 102f))
        drawCircle(color = skinShadow.copy(alpha = 0.5f), radius = 5f * sx, center = pt(62f, 102f))
        drawCircle(color = skin, radius = 10f * sx, center = pt(138f, 102f))
        drawCircle(color = skinShadow.copy(alpha = 0.5f), radius = 5f * sx, center = pt(138f, 102f))

        // Face shape
        val faceW = listOf(76f, 70f, 80f, 72f, 74f).getOrElse(config.faceShape) { 76f }
        val faceH = listOf(76f, 80f, 73f, 79f, 78f).getOrElse(config.faceShape) { 76f }
        drawRoundRect(
            color = skin,
            topLeft = pt(100f - faceW / 2f, 64f),
            size = sz(faceW, faceH),
            cornerRadius = CornerRadius((faceW * 0.48f) * sx, (faceH * 0.48f) * sy)
        )

        // Facial hair
        when (config.facialHair) {
            1 -> drawOval(color = hair.copy(alpha = 0.92f), topLeft = pt(67f, 114f), size = sz(66f, 30f))
            2 -> drawOval(color = hair, topLeft = pt(86f, 112f), size = sz(28f, 7f))
            3 -> drawOval(color = hair, topLeft = pt(91f, 126f), size = sz(18f, 15f))
            4 -> drawOval(color = hair.copy(alpha = 0.25f), topLeft = pt(69f, 116f), size = sz(62f, 26f))
            5 -> {
                drawOval(color = hair, topLeft = pt(88f, 113f), size = sz(24f, 6f))
                drawOval(color = hair, topLeft = pt(96f, 128f), size = sz(8f, 10f))
            }
        }

        // Cheeks
        drawOval(color = Color(0xFFF06B78).copy(alpha = 0.28f), topLeft = pt(66f, 107f), size = sz(13f, 7f))
        drawOval(color = Color(0xFFF06B78).copy(alpha = 0.28f), topLeft = pt(121f, 107f), size = sz(13f, 7f))

        // Brows
        val browYOffset = if (config.expression == 4) -4f else 0f
        val browTilt = when (config.expression) {
            6, 11 -> 3f
            5, 10 -> -3f
            else -> 0f
        }
        drawLine(color = hair, start = pt(74f, 84f + browYOffset - browTilt), end = pt(90f, 84f + browYOffset + browTilt), strokeWidth = 3.4f * sx, cap = StrokeCap.Round)
        drawLine(color = hair, start = pt(110f, 84f + browYOffset + browTilt), end = pt(126f, 84f + browYOffset - browTilt), strokeWidth = 3.4f * sx, cap = StrokeCap.Round)

        // Eyes
        fun drawStandardEye(cx: Float, cy: Float, r: Float = 7.4f) {
            drawCircle(color = Color.White, radius = (r + 2f) * sx, center = pt(cx, cy))
            drawCircle(color = eyeColor, radius = r * sx, center = pt(cx, cy))
            drawCircle(color = Color.White, radius = 2.4f * sx, center = pt(cx - 2.3f, cy - 2.3f))
            if (config.isFemale) {
                val lash = Path().apply {
                    moveTo((cx - r - 2f) * sx, (cy - 3f) * sy)
                    quadraticTo(cx * sx, (cy - r - 4f) * sy, (cx + r + 2f) * sx, (cy - 3f) * sy)
                }
                drawPath(lash, color = Color(0xFF1F1C20), style = Stroke(width = 2.2f * sx, cap = StrokeCap.Round))
            }
        }

        when (config.expression) {
            3 -> { // Happy closed arcs
                listOf(82f, 118f).forEach { cx ->
                    val arc = Path().apply {
                        moveTo((cx - 8f) * sx, 100f * sy)
                        quadraticTo(cx * sx, 91f * sy, (cx + 8f) * sx, 100f * sy)
                    }
                    drawPath(arc, color = Color(0xFF221D20), style = Stroke(width = 3.5f * sx, cap = StrokeCap.Round))
                }
            }
            2 -> { // Wink
                drawStandardEye(82f, 99f)
                val arc = Path().apply {
                    moveTo(110f * sx, 100f * sy)
                    quadraticTo(118f * sx, 92f * sy, 126f * sx, 100f * sy)
                }
                drawPath(arc, color = Color(0xFF221D20), style = Stroke(width = 3.5f * sx, cap = StrokeCap.Round))
            }
            4 -> {
                drawStandardEye(82f, 99f, 8.2f)
                drawStandardEye(118f, 99f, 8.2f)
            }
            else -> {
                drawStandardEye(82f, 99f)
                drawStandardEye(118f, 99f)
            }
        }

        // Mouth
        val mouthStroke = Stroke(width = 3.2f * sx, cap = StrokeCap.Round)
        when (config.expression) {
            1, 3 -> { // Bright grin
                val grin = Path().apply {
                    moveTo(89f * sx, 116f * sy)
                    quadraticTo(100f * sx, 130f * sy, 111f * sx, 116f * sy)
                    close()
                }
                drawPath(grin, color = Color(0xFF6E222B))
            }
            4 -> drawOval(color = Color(0xFF6E222B), topLeft = pt(95f, 115f), size = sz(10f, 12f))
            5 -> {
                val p = Path().apply {
                    moveTo(92f * sx, 123f * sy)
                    quadraticTo(100f * sx, 117f * sy, 108f * sx, 123f * sy)
                }
                drawPath(p, color = Color(0xFF3D2227), style = mouthStroke)
            }
            6 -> drawLine(color = Color(0xFF3D2227), start = pt(92f, 120f), end = pt(108f, 120f), strokeWidth = 3f * sx, cap = StrokeCap.Round)
            7, 11 -> {
                val p = Path().apply {
                    moveTo(92f * sx, 120f * sy)
                    quadraticTo(102f * sx, 124f * sy, 110f * sx, 116f * sy)
                }
                drawPath(p, color = Color(0xFF3D2227), style = mouthStroke)
            }
            8 -> drawCircle(color = Color(0xFFC94B5C), radius = 3.8f * sx, center = pt(100f, 120f))
            9 -> {
                val p = Path().apply {
                    moveTo(90f * sx, 117f * sy)
                    quadraticTo(100f * sx, 125f * sy, 110f * sx, 117f * sy)
                }
                drawPath(p, color = Color(0xFF3D2227), style = mouthStroke)
                drawOval(color = Color(0xFFF06B78), topLeft = pt(95f, 119f), size = sz(10f, 10f))
            }
            else -> {
                val p = Path().apply {
                    moveTo(91f * sx, 118f * sy)
                    quadraticTo(100f * sx, 126f * sy, 109f * sx, 118f * sy)
                }
                drawPath(p, color = Color(0xFF3D2227), style = mouthStroke)
            }
        }

        // Front hair
        when (config.hairStyle) {
            1 -> { // Curly cloud
                listOf(
                    Triple(72f, 64f, 17f), Triple(92f, 54f, 19f), Triple(114f, 56f, 18f),
                    Triple(131f, 68f, 16f), Triple(62f, 80f, 13f), Triple(138f, 82f, 13f)
                ).forEach { (cx, cy, r) -> drawCircle(color = hair, radius = r * sx, center = pt(cx, cy)) }
            }
            6 -> { // Short buzz
                drawOval(color = hair, topLeft = pt(62f, 54f), size = sz(76f, 24f))
            }
            8 -> { // Spiky crown
                val spikes = Path().apply {
                    moveTo(56f * sx, 96f * sy)
                    lineTo(54f * sx, 70f * sy)
                    lineTo(74f * sx, 44f * sy)
                    lineTo(94f * sx, 54f * sy)
                    lineTo(106f * sx, 38f * sy)
                    lineTo(122f * sx, 54f * sy)
                    lineTo(142f * sx, 52f * sy)
                    lineTo(144f * sx, 96f * sy)
                    quadraticTo(124f * sx, 72f * sy, 100f * sx, 74f * sy)
                    quadraticTo(76f * sx, 72f * sy, 56f * sx, 96f * sy)
                    close()
                }
                drawPath(spikes, color = hair)
            }
            else -> { // Classic messy / side-swept / bangs
                val bangs = Path().apply {
                    moveTo(56f * sx, 96f * sy)
                    cubicTo(54f * sx, 64f * sy, 74f * sx, 46f * sy, 100f * sx, 48f * sy)
                    cubicTo(126f * sx, 46f * sy, 146f * sx, 64f * sy, 144f * sx, 96f * sy)
                    quadraticTo(126f * sx, 74f * sy, 104f * sx, 78f * sy)
                    quadraticTo(86f * sx, 72f * sy, 56f * sx, 96f * sy)
                    close()
                }
                drawPath(bangs, color = hair)
            }
        }

        // Glasses
        when (config.glassesStyle) {
            1 -> { // Round scholar
                val st = Stroke(width = 3f * sx)
                drawCircle(color = glassColor, radius = 13f * sx, center = pt(82f, 99f), style = st)
                drawCircle(color = glassColor, radius = 13f * sx, center = pt(118f, 99f), style = st)
                drawLine(color = glassColor, start = pt(95f, 99f), end = pt(105f, 99f), strokeWidth = 3f * sx)
            }
            2 -> { // Dark shades
                drawRoundRect(color = glassColor, topLeft = pt(67f, 89f), size = sz(29f, 19f), cornerRadius = CornerRadius(6f * sx, 6f * sy))
                drawRoundRect(color = glassColor, topLeft = pt(104f, 89f), size = sz(29f, 19f), cornerRadius = CornerRadius(6f * sx, 6f * sy))
                drawLine(color = glassColor, start = pt(96f, 95f), end = pt(104f, 95f), strokeWidth = 3.5f * sx)
            }
            3 -> { // Square frames
                val st = Stroke(width = 3.2f * sx)
                drawRoundRect(color = glassColor, topLeft = pt(68f, 88f), size = sz(27f, 21f), cornerRadius = CornerRadius(5f * sx, 5f * sy), style = st)
                drawRoundRect(color = glassColor, topLeft = pt(105f, 88f), size = sz(27f, 21f), cornerRadius = CornerRadius(5f * sx, 5f * sy), style = st)
                drawLine(color = glassColor, start = pt(95f, 97f), end = pt(105f, 97f), strokeWidth = 3f * sx)
            }
            4 -> { // Half-rim
                drawLine(color = glassColor, start = pt(68f, 90f), end = pt(95f, 92f), strokeWidth = 3.5f * sx, cap = StrokeCap.Round)
                drawLine(color = glassColor, start = pt(105f, 92f), end = pt(132f, 90f), strokeWidth = 3.5f * sx, cap = StrokeCap.Round)
                drawLine(color = glassColor, start = pt(95f, 95f), end = pt(105f, 95f), strokeWidth = 2.5f * sx)
            }
        }

        // Headwear
        when (config.headwearStyle) {
            1 -> { // Cap
                drawOval(color = headAcc, topLeft = pt(56f, 44f), size = sz(88f, 46f))
                drawRoundRect(color = headAccShadow, topLeft = pt(54f, 66f), size = sz(102f, 12f), cornerRadius = CornerRadius(6f * sx, 6f * sy))
            }
            2 -> { // Pom Beanie
                drawCircle(color = headAccShadow, radius = 10f * sx, center = pt(100f, 36f))
                drawOval(color = headAcc, topLeft = pt(56f, 42f), size = sz(88f, 52f))
                drawRoundRect(color = headAccShadow, topLeft = pt(54f, 66f), size = sz(92f, 14f), cornerRadius = CornerRadius(7f * sx, 7f * sy))
            }
            3 -> { // Crown
                val crown = Path().apply {
                    moveTo(68f * sx, 62f * sy)
                    lineTo(62f * sx, 36f * sy)
                    lineTo(84f * sx, 48f * sy)
                    lineTo(100f * sx, 28f * sy)
                    lineTo(116f * sx, 48f * sy)
                    lineTo(138f * sx, 36f * sy)
                    lineTo(132f * sx, 62f * sy)
                    close()
                }
                drawPath(crown, color = Color(0xFFF5C542))
                drawPath(crown, color = Color(0xFFB88318), style = Stroke(width = 2.4f * sx, join = StrokeJoin.Round))
                drawCircle(color = headAcc, radius = 4f * sx, center = pt(100f, 48f))
            }
            4 -> { // Headband
                drawRoundRect(color = headAcc, topLeft = pt(57f, 70f), size = sz(86f, 11f), cornerRadius = CornerRadius(5f * sx, 5f * sy))
                drawCircle(color = Color(0xFFF8F4F5), radius = 4.5f * sx, center = pt(100f, 75.5f))
            }
        }
    }
}

private enum class StudioCategory(val label: String) {
    FACE("Face"),
    BODY("Body"),
    MOOD("Mood"),
    HAIR("Hair"),
    BEARD("Beard"),
    GLASSES("Glasses"),
    HATS("Hats"),
    OUTFIT("Outfit"),
    BACKDROP("Backdrop")
}

@Composable
fun AvatarStudioModal(
    initialConfig: AvatarConfig,
    initialUsername: String,
    onDismiss: () -> Unit,
    onSave: (AvatarConfig, String) -> Unit
) {
    var draft by remember { mutableStateOf(initialConfig) }
    var draftName by remember { mutableStateOf(initialUsername) }
    var activeCat by remember { mutableStateOf(StudioCategory.FACE) }

    fun randomize() {
        val female = Random.nextBoolean()
        draft = AvatarConfig(
            isFemale = female,
            skinHex = AvatarPalettes.skin.random(),
            faceShape = Random.nextInt(5),
            bodyStyle = Random.nextInt(5),
            eyeHex = AvatarPalettes.eyes.random(),
            expression = Random.nextInt(12),
            hairHex = AvatarPalettes.hair.random(),
            hairStyle = Random.nextInt(10),
            facialHair = if (!female && Random.nextFloat() > 0.65f) Random.nextInt(1, 6) else 0,
            glassesStyle = if (Random.nextFloat() > 0.65f) Random.nextInt(1, 5) else 0,
            glassesHex = AvatarPalettes.accent.random(),
            headwearStyle = if (Random.nextFloat() > 0.7f) Random.nextInt(1, 5) else 0,
            headwearHex = AvatarPalettes.accent.random(),
            clothesStyle = Random.nextInt(4),
            clothesHex = AvatarPalettes.accent.random(),
            bgHex = AvatarPalettes.backgrounds.take(16).random()
        )
    }

    Dialog(onDismissRequest = onDismiss, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(EliteColors.BgCanvas)
                .statusBarsPadding()
                .navigationBarsPadding()
        ) {
            // Top Preview Stage matching PDF Pages 2–18
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(draft.bgHex))
                    .padding(horizontal = 16.dp, vertical = 14.dp)
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.fillMaxWidth()) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Box(
                            modifier = Modifier
                                .size(40.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(Color.White.copy(alpha = 0.88f))
                                .border(1.dp, Color.Black.copy(alpha = 0.12f), RoundedCornerShape(12.dp))
                                .clickable { onDismiss() },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(Icons.Default.Close, contentDescription = "Close", tint = Color(0xFF1F1216))
                        }

                        OutlinedTextField(
                            value = draftName,
                            onValueChange = { if (it.length <= 20) draftName = it },
                            singleLine = true,
                            modifier = Modifier.width(156.dp),
                            shape = RoundedCornerShape(12.dp),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedContainerColor = Color.White.copy(alpha = 0.82f),
                                unfocusedContainerColor = Color.White.copy(alpha = 0.55f),
                                focusedBorderColor = EliteColors.RosePrimary,
                                unfocusedBorderColor = Color.White.copy(alpha = 0.4f),
                                focusedTextColor = Color(0xFF1F1216),
                                unfocusedTextColor = Color(0xFF1F1216)
                            )
                        )

                        BeveledButton(
                            onClick = { onSave(draft, draftName) },
                            tone = ButtonTone.ROSE
                        ) {
                            Text("Save", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp, color = Color.White)
                        }
                    }

                    Spacer(Modifier.height(6.dp))

                    Box(modifier = Modifier.fillMaxWidth().height(172.dp)) {
                        AvatarRenderer(
                            config = draft,
                            showHalo = true,
                            modifier = Modifier
                                .size(172.dp)
                                .align(Alignment.BottomCenter)
                        )

                        // Bottom-left Randomize button
                        Box(
                            modifier = Modifier
                                .align(Alignment.BottomStart)
                                .size(42.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .background(Color.White.copy(alpha = 0.92f))
                                .border(1.dp, Color.Black.copy(alpha = 0.12f), RoundedCornerShape(14.dp))
                                .clickable { randomize() },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(Icons.Default.Shuffle, contentDescription = "Randomize", tint = EliteColors.RosePrimary, modifier = Modifier.size(20.dp))
                        }

                        // Bottom-right Gender toggle pill
                        Row(
                            modifier = Modifier
                                .align(Alignment.BottomEnd)
                                .clip(RoundedCornerShape(14.dp))
                                .background(Color.White.copy(alpha = 0.90f))
                                .padding(3.dp),
                            horizontalArrangement = Arrangement.spacedBy(2.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(34.dp, 30.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (draft.isFemale) Color(0xFFE85867) else Color.Transparent)
                                    .clickable { draft = draft.copy(isFemale = true, facialHair = 0) },
                                contentAlignment = Alignment.Center
                            ) {
                                Text("♀", fontWeight = FontWeight.Black, fontSize = 16.sp, color = if (draft.isFemale) Color.White else Color(0xFF6A5A60))
                            }
                            Box(
                                modifier = Modifier
                                    .size(34.dp, 30.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (!draft.isFemale) Color(0xFF3B82F6) else Color.Transparent)
                                    .clickable { draft = draft.copy(isFemale = false) },
                                contentAlignment = Alignment.Center
                            ) {
                                Text("♂", fontWeight = FontWeight.Black, fontSize = 16.sp, color = if (!draft.isFemale) Color.White else Color(0xFF6A5A60))
                            }
                        }
                    }
                }
            }

            // Category Tabs
            LazyRow(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(EliteColors.BgSurface)
                    .padding(horizontal = 8.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                items(StudioCategory.entries) { cat ->
                    val active = activeCat == cat
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(12.dp))
                            .background(if (active) EliteColors.RoseSoftBg else Color.Transparent)
                            .border(
                                width = if (active) 1.dp else 0.dp,
                                color = if (active) EliteColors.RoseBorderActive else Color.Transparent,
                                shape = RoundedCornerShape(12.dp)
                            )
                            .clickable { activeCat = cat }
                            .padding(horizontal = 12.dp, vertical = 8.dp)
                    ) {
                        Text(
                            text = cat.label,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = if (active) EliteColors.RoseAccent else EliteColors.TextSecondary
                        )
                    }
                }
            }

            // Option Swatches + Live Preview Grid
            Column(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                when (activeCat) {
                    StudioCategory.FACE -> {
                        SwatchStrip(AvatarPalettes.skin, draft.skinHex) { draft = draft.copy(skinHex = it) }
                        OptionPreviewGrid(
                            labels = listOf("Soft", "Oval", "Chibi", "Sculpted", "Sharp"),
                            selected = draft.faceShape,
                            previewFor = { draft.copy(faceShape = it) },
                            onSelect = { draft = draft.copy(faceShape = it) }
                        )
                    }
                    StudioCategory.BODY -> {
                        OptionPreviewGrid(
                            labels = listOf("Slim", "Balanced", "Athletic", "Tailored", "Broad"),
                            selected = draft.bodyStyle,
                            previewFor = { draft.copy(bodyStyle = it) },
                            onSelect = { draft = draft.copy(bodyStyle = it) }
                        )
                    }
                    StudioCategory.MOOD -> {
                        SwatchStrip(AvatarPalettes.eyes, draft.eyeHex) { draft = draft.copy(eyeHex = it) }
                        OptionPreviewGrid(
                            labels = listOf("Calm", "Grin", "Wink", "Laugh", "Surprised", "Worried", "Focused", "Smirk", "Whistle", "Playful", "Nervous", "Confident"),
                            selected = draft.expression,
                            previewFor = { draft.copy(expression = it) },
                            onSelect = { draft = draft.copy(expression = it) }
                        )
                    }
                    StudioCategory.HAIR -> {
                        SwatchStrip(AvatarPalettes.hair, draft.hairHex) { draft = draft.copy(hairHex = it) }
                        OptionPreviewGrid(
                            labels = listOf("Messy", "Curly", "High Bun", "Side Part", "Long Wave", "Twin Tail", "Buzz", "Undercut", "Spiky", "Sleek Bob"),
                            selected = draft.hairStyle,
                            previewFor = { draft.copy(hairStyle = it) },
                            onSelect = { draft = draft.copy(hairStyle = it) }
                        )
                    }
                    StudioCategory.BEARD -> {
                        OptionPreviewGrid(
                            labels = listOf("None", "Full Beard", "Mustache", "Goatee", "Stubble", "Soul Patch"),
                            selected = draft.facialHair,
                            previewFor = { draft.copy(facialHair = it) },
                            onSelect = { draft = draft.copy(facialHair = it) }
                        )
                    }
                    StudioCategory.GLASSES -> {
                        SwatchStrip(AvatarPalettes.accent, draft.glassesHex) { draft = draft.copy(glassesHex = it) }
                        OptionPreviewGrid(
                            labels = listOf("None", "Scholar", "Shades", "Square", "Half-Rim"),
                            selected = draft.glassesStyle,
                            previewFor = { draft.copy(glassesStyle = it) },
                            onSelect = { draft = draft.copy(glassesStyle = it) }
                        )
                    }
                    StudioCategory.HATS -> {
                        SwatchStrip(AvatarPalettes.accent, draft.headwearHex) { draft = draft.copy(headwearHex = it) }
                        OptionPreviewGrid(
                            labels = listOf("None", "Cap", "Beanie", "Crown", "Headband"),
                            selected = draft.headwearStyle,
                            previewFor = { draft.copy(headwearStyle = it) },
                            onSelect = { draft = draft.copy(headwearStyle = it) }
                        )
                    }
                    StudioCategory.OUTFIT -> {
                        SwatchStrip(AvatarPalettes.accent, draft.clothesHex) { draft = draft.copy(clothesHex = it) }
                        OptionPreviewGrid(
                            labels = listOf("Classic Tee", "Elite Hoodie", "Academy Blazer", "Turtleneck"),
                            selected = draft.clothesStyle,
                            previewFor = { draft.copy(clothesStyle = it) },
                            onSelect = { draft = draft.copy(clothesStyle = it) },
                            columns = 2
                        )
                    }
                    StudioCategory.BACKDROP -> {
                        LazyVerticalGrid(
                            columns = GridCells.Fixed(5),
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            itemsIndexed(AvatarPalettes.backgrounds) { _, hex ->
                                val active = draft.bgHex == hex
                                Box(
                                    modifier = Modifier
                                        .aspectRatio(1f)
                                        .clip(RoundedCornerShape(16.dp))
                                        .background(Color(hex))
                                        .border(
                                            width = if (active) 2.5.dp else 1.dp,
                                            color = if (active) Color.White else Color.White.copy(alpha = 0.16f),
                                            shape = RoundedCornerShape(16.dp)
                                        )
                                        .clickable { draft = draft.copy(bgHex = hex) },
                                    contentAlignment = Alignment.Center
                                ) {
                                    if (active) {
                                        Icon(Icons.Default.Check, contentDescription = null, tint = Color.White, modifier = Modifier.size(20.dp))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun SwatchStrip(
    swatches: List<Long>,
    selectedHex: Long,
    onSelect: (Long) -> Unit
) {
    LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        items(swatches) { hex ->
            val active = selectedHex == hex
            Box(
                modifier = Modifier
                    .size(36.dp)
                    .clip(CircleShape)
                    .background(Color(hex))
                    .border(
                        width = if (active) 2.5.dp else 1.dp,
                        color = if (active) Color.White else Color.White.copy(alpha = 0.25f),
                        shape = CircleShape
                    )
                    .clickable { onSelect(hex) },
                contentAlignment = Alignment.Center
            ) {
                if (active) {
                    Icon(Icons.Default.Check, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                }
            }
        }
    }
}

@Composable
private fun OptionPreviewGrid(
    labels: List<String>,
    selected: Int,
    previewFor: (Int) -> AvatarConfig,
    onSelect: (Int) -> Unit,
    columns: Int = 3
) {
    LazyVerticalGrid(
        columns = GridCells.Fixed(columns),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        contentPadding = PaddingValues(bottom = 12.dp)
    ) {
        itemsIndexed(labels) { idx, label ->
            val active = selected == idx
            Column(
                modifier = Modifier
                    .clip(RoundedCornerShape(16.dp))
                    .background(if (active) Color(0xFF221317) else EliteColors.BgSurface)
                    .border(
                        width = if (active) 2.dp else 1.dp,
                        color = if (active) EliteColors.RoseBorderActive else EliteColors.BorderSubtle,
                        shape = RoundedCornerShape(16.dp)
                    )
                    .clickable { onSelect(idx) }
                    .padding(8.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                AvatarRenderer(config = previewFor(idx), modifier = Modifier.size(66.dp))
                Text(label, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFE6E0E2), maxLines = 1)
            }
        }
    }
}
