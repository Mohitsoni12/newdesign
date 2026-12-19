package com.elitechess.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.elitechess.app.R

private val QrInk = Color(0xFF2D1519)
private val QrHalo = Color(0xFFFCEBED)

@Composable
fun QRCodeCardMatrix(seed: String, modifier: Modifier = Modifier) {
    val matrixSize = 21
    val dots = remember(seed) {
        var h = 2166136261L.toInt()
        for (ch in seed) {
            h = h xor ch.code
            h *= 16777619
        }
        fun isFinder(x: Int, y: Int): Boolean =
            (x < 7 && y < 7) || (x >= matrixSize - 7 && y < 7) || (x < 7 && y >= matrixSize - 7)

        fun isCenter(x: Int, y: Int): Boolean =
            x in 7..13 && y in 7..13

        val list = mutableListOf<Pair<Int, Int>>()
        for (y in 0 until matrixSize) {
            for (x in 0 until matrixSize) {
                if (isFinder(x, y) || isCenter(x, y)) continue
                if (x == 6 || y == 6) {
                    if ((x + y) % 2 == 0) list.add(x to y)
                    continue
                }
                if ((x <= 7 && y <= 7) || (x >= matrixSize - 8 && y <= 7) || (x <= 7 && y >= matrixSize - 8)) continue
                val hash = (h xor (x * 73856093) xor (y * 19349663)) * 2654435761L.toInt()
                if ((hash.toUInt() % 100u) < 52u) {
                    list.add(x to y)
                }
            }
        }
        list
    }

    Box(
        modifier = modifier
            .size(204.dp)
            .clip(RoundedCornerShape(18.dp))
            .background(Color.White)
            .padding(12.dp),
        contentAlignment = Alignment.Center
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val cell = size.width / matrixSize
            fun drawFinder(fx: Int, fy: Int) {
                val left = fx * cell
                val top = fy * cell
                val outer = cell * 6f
                drawRoundRect(
                    color = QrInk,
                    topLeft = Offset(left + cell * 0.5f, top + cell * 0.5f),
                    size = Size(outer, outer),
                    cornerRadius = CornerRadius(cell * 1.1f, cell * 1.1f),
                    style = Stroke(width = cell * 0.92f)
                )
                val inner = cell * 3.1f
                drawRoundRect(
                    color = QrInk,
                    topLeft = Offset(left + cell * 1.95f, top + cell * 1.95f),
                    size = Size(inner, inner),
                    cornerRadius = CornerRadius(cell * 0.65f, cell * 0.65f)
                )
            }
            drawFinder(0, 0)
            drawFinder(matrixSize - 7, 0)
            drawFinder(0, matrixSize - 7)

            dots.forEach { (x, y) ->
                drawCircle(
                    color = QrInk,
                    radius = cell * 0.42f,
                    center = Offset((x + 0.5f) * cell, (y + 0.5f) * cell)
                )
            }
        }

        Box(
            modifier = Modifier
                .size(48.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(QrHalo)
                .border(2.dp, Color.White, RoundedCornerShape(12.dp)),
            contentAlignment = Alignment.BottomCenter
        ) {
            Image(
                painter = painterResource(id = R.drawable.chibi_calm),
                contentDescription = null,
                contentScale = ContentScale.Fit,
                modifier = Modifier.size(44.dp)
            )
        }
    }
}
