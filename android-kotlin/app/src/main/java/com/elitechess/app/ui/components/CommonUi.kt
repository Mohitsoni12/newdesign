package com.elitechess.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.elitechess.app.ui.theme.DisplayFont
import com.elitechess.app.ui.theme.EliteColors

enum class ButtonTone {
    ROSE, DARK, GREEN, RED
}

@Composable
fun BeveledButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    tone: ButtonTone = ButtonTone.ROSE,
    enabled: Boolean = true,
    cornerRadius: Dp = 14.dp,
    content: @Composable RowScope.() -> Unit
) {
    val topBrush = when (tone) {
        ButtonTone.ROSE -> Brush.verticalGradient(listOf(EliteColors.RoseLight, EliteColors.RosePrimary))
        ButtonTone.DARK -> Brush.verticalGradient(listOf(Color(0xFF1F1E27), Color(0xFF16151C)))
        ButtonTone.GREEN -> Brush.verticalGradient(listOf(Color(0xFF22C55E), Color(0xFF16A34A)))
        ButtonTone.RED -> Brush.verticalGradient(listOf(Color(0xFFEF4444), Color(0xFFDC2626)))
    }
    val bevelColor = when (tone) {
        ButtonTone.ROSE -> EliteColors.RoseBevel
        ButtonTone.DARK -> Color(0xFF0C0B0F)
        ButtonTone.GREEN -> Color(0xFF166534)
        ButtonTone.RED -> Color(0xFF991B1B)
    }
    val borderColor = when (tone) {
        ButtonTone.ROSE -> Color(0x55FFFFFF)
        ButtonTone.DARK -> EliteColors.BorderStrong
        ButtonTone.GREEN -> Color(0x55BBF7D0)
        ButtonTone.RED -> Color(0x55FECACA)
    }

    val shape = RoundedCornerShape(cornerRadius)
    Box(
        modifier = modifier
            .heightIn(min = 46.dp)
            .drawBehind {
                drawRoundRect(
                    color = if (enabled) bevelColor else bevelColor.copy(alpha = 0.4f),
                    topLeft = Offset(0f, 3.dp.toPx()),
                    size = Size(size.width, size.height),
                    cornerRadius = CornerRadius(cornerRadius.toPx(), cornerRadius.toPx())
                )
            }
            .clip(shape)
            .background(if (enabled) topBrush else Brush.verticalGradient(listOf(Color(0xFF25242C), Color(0xFF1E1D24))))
            .border(1.dp, borderColor, shape)
            .clickable(enabled = enabled, onClick = onClick)
            .padding(horizontal = 16.dp, vertical = 12.dp),
        contentAlignment = Alignment.Center
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            content = content
        )
    }
}

@Composable
fun CardSurface(
    modifier: Modifier = Modifier,
    cornerRadius: Dp = 20.dp,
    bgColor: Color = EliteColors.BgSurface,
    borderColor: Color = EliteColors.BorderSubtle,
    content: @Composable () -> Unit
) {
    val shape = RoundedCornerShape(cornerRadius)
    Box(
        modifier = modifier
            .clip(shape)
            .background(bgColor)
            .border(1.dp, borderColor, shape)
    ) {
        content()
    }
}

@Composable
fun SectionTitle(title: String, trailing: (@Composable () -> Unit)? = null) {
    androidx.compose.foundation.layout.Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier.padding(horizontal = 2.dp)
    ) {
        Text(
            text = title,
            fontFamily = DisplayFont,
            fontWeight = FontWeight.ExtraBold,
            fontSize = 19.sp,
            color = Color.White,
            modifier = Modifier.weight(1f)
        )
        trailing?.invoke()
    }
}
