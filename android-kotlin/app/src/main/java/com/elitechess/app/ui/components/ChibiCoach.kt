package com.elitechess.app.ui.components

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.elitechess.app.data.CoachMood
import com.elitechess.app.ui.theme.EliteColors

@Composable
fun ChibiCoach(
    mood: CoachMood,
    text: String,
    modifier: Modifier = Modifier,
    highlight: String? = null,
    flushBottom: Boolean = false
) {
    Row(
        modifier = modifier,
        verticalAlignment = if (flushBottom) Alignment.Bottom else Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // Pure zero-background transparent chibi cutout
        Image(
            painter = painterResource(id = SpriteResources.chibi(mood)),
            contentDescription = "EliteChess Coach",
            contentScale = ContentScale.Fit,
            alignment = Alignment.BottomCenter,
            modifier = Modifier
                .width(if (flushBottom) 92.dp else 86.dp)
                .height(if (flushBottom) 98.dp else 90.dp)
        )

        Box(
            modifier = Modifier
                .weight(1f)
                .padding(bottom = if (flushBottom) 10.dp else 0.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(EliteColors.BgSurface)
                .border(1.dp, EliteColors.BorderStrong, RoundedCornerShape(16.dp))
                .padding(horizontal = 14.dp, vertical = 12.dp)
        ) {
            val annotated = buildAnnotatedString {
                if (!highlight.isNullOrBlank() && text.contains(highlight)) {
                    val idx = text.indexOf(highlight)
                    append(text.substring(0, idx))
                    withStyle(SpanStyle(color = EliteColors.RoseAccent, fontWeight = FontWeight.Bold)) {
                        append(highlight)
                    }
                    append(text.substring(idx + highlight.length))
                } else {
                    append(text)
                }
            }
            Text(
                text = annotated,
                fontSize = 13.sp,
                lineHeight = 18.sp,
                color = EliteColors.TextPrimary,
                fontWeight = FontWeight.Medium
            )
        }
    }
}
