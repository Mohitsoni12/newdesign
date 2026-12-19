package com.elitechess.app.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import com.elitechess.app.data.BoardArrow
import com.elitechess.app.data.BoardCrop
import com.elitechess.app.data.BoardTheme
import com.elitechess.app.data.PieceSetId
import com.elitechess.app.engine.ChessBoardState
import com.elitechess.app.engine.Piece
import com.elitechess.app.engine.PieceColor
import com.elitechess.app.engine.PieceType
import com.elitechess.app.engine.Square
import com.elitechess.app.ui.theme.EliteColors
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.sin

@Composable
fun ChessBoardView(
    fen: String,
    theme: BoardTheme,
    pieceSet: PieceSetId = PieceSetId.ELITE_NATIVE,
    modifier: Modifier = Modifier,
    flipped: Boolean = false,
    interactive: Boolean = false,
    showCoords: Boolean = false,
    crop: BoardCrop? = null,
    selectedSquare: String? = null,
    legalTargets: List<String> = emptyList(),
    highlightSquares: List<String> = emptyList(),
    lastMoveFrom: String? = null,
    lastMoveTo: String? = null,
    openRings: List<String> = emptyList(),
    arrows: List<BoardArrow> = emptyList(),
    badgeSquare: String? = null,
    badgeIsCorrect: Boolean? = null,
    onSquareTap: ((String) -> Unit)? = null
) {
    val board = remember(fen) { ChessBoardState.fromFen(fen) }
    val rows = remember(crop, flipped) {
        if (crop != null) {
            (crop.rowStart until (crop.rowStart + crop.size)).toList()
        } else {
            if (flipped) (7 downTo 0).toList() else (0..7).toList()
        }
    }
    val cols = remember(crop, flipped) {
        if (crop != null) {
            (crop.colStart until (crop.colStart + crop.size)).toList()
        } else {
            if (flipped) (7 downTo 0).toList() else (0..7).toList()
        }
    }

    // Smooth GPU glide animation progress (1f = at origin square, 0f = settled on destination square)
    val moveProgress = remember { Animatable(0f) }
    LaunchedEffect(fen, lastMoveFrom, lastMoveTo) {
        if (lastMoveFrom != null && lastMoveTo != null && crop == null) {
            moveProgress.snapTo(1f)
            moveProgress.animateTo(
                targetValue = 0f,
                animationSpec = tween(durationMillis = 230, easing = FastOutSlowInEasing)
            )
        } else {
            moveProgress.snapTo(0f)
        }
    }

    val density = LocalDensity.current

    BoxWithConstraints(
        modifier = modifier
            .fillMaxWidth()
            .aspectRatio(1f)
            .background(theme.borderColor)
    ) {
        val cellPx = with(density) { (maxWidth / cols.size).toPx() }

        Column(modifier = Modifier.fillMaxSize()) {
            rows.forEachIndexed { rIdx, r ->
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f)
                ) {
                    cols.forEachIndexed { cIdx, c ->
                        val sq = Square(r, c)
                        val sqName = sq.algebraic
                        val isLight = (r + c) % 2 == 0
                        val baseColor = if (isLight) theme.lightSquare else theme.darkSquare
                        val isSelected = selectedSquare == sqName
                        val isHighlighted = sqName in highlightSquares
                        val isTarget = sqName in legalTargets
                        val isRing = sqName in openRings
                        val piece: Piece? = board.pieceAt(r, c)

                        // Compute glide origin if this square received the moving piece (or castled rook)
                        val glideFromName: String? = if (piece != null && lastMoveFrom != null && lastMoveTo != null && crop == null) {
                            when {
                                sqName == lastMoveTo -> lastMoveFrom
                                piece.type == PieceType.ROOK && lastMoveFrom == "e1" && lastMoveTo == "g1" && sqName == "f1" -> "h1"
                                piece.type == PieceType.ROOK && lastMoveFrom == "e1" && lastMoveTo == "c1" && sqName == "d1" -> "a1"
                                piece.type == PieceType.ROOK && lastMoveFrom == "e8" && lastMoveTo == "g8" && sqName == "f8" -> "h8"
                                piece.type == PieceType.ROOK && lastMoveFrom == "e8" && lastMoveTo == "c8" && sqName == "d8" -> "a8"
                                else -> null
                            }
                        } else null

                        val glideFromSq = glideFromName?.let { Square.fromAlgebraic(it) }
                        val deltaCols = if (glideFromSq != null) {
                            val fromCIdx = cols.indexOf(glideFromSq.col)
                            if (fromCIdx >= 0) fromCIdx - cIdx else 0
                        } else 0
                        val deltaRows = if (glideFromSq != null) {
                            val fromRIdx = rows.indexOf(glideFromSq.row)
                            if (fromRIdx >= 0) fromRIdx - rIdx else 0
                        } else 0
                        val isAnimatingPiece = (deltaCols != 0 || deltaRows != 0) && moveProgress.value > 0.001f

                        val bg = when {
                            isSelected || isHighlighted -> EliteColors.HighlightYellow.copy(alpha = 0.85f)
                            else -> baseColor
                        }

                        Box(
                            modifier = Modifier
                                .fillMaxHeight()
                                .weight(1f)
                                .zIndex(if (isAnimatingPiece) 10f else 0f)
                                .background(bg)
                                .then(
                                    if (interactive && onSquareTap != null) {
                                        Modifier.clickable { onSquareTap(sqName) }
                                    } else {
                                        Modifier
                                    }
                                ),
                            contentAlignment = Alignment.Center
                        ) {
                            if (showCoords && crop == null) {
                                if (cIdx == 0) {
                                    Text(
                                        text = "${8 - r}",
                                        fontSize = 9.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = if (isLight) theme.coordLight else theme.coordDark,
                                        modifier = Modifier
                                            .align(Alignment.TopStart)
                                            .padding(start = 2.dp, top = 1.dp)
                                    )
                                }
                                if (rIdx == rows.lastIndex) {
                                    Text(
                                        text = "${('a' + c)}",
                                        fontSize = 9.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = if (isLight) theme.coordLight else theme.coordDark,
                                        modifier = Modifier
                                            .align(Alignment.BottomEnd)
                                            .padding(end = 2.dp, bottom = 1.dp)
                                    )
                                }
                            }

                            if (isRing) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxSize(0.42f)
                                        .border(3.dp, Color(0xCC22C55E), CircleShape)
                                )
                            }

                            if (piece != null) {
                                val pieceModifier = Modifier
                                    .fillMaxSize()
                                    .padding(2.dp)
                                    .graphicsLayer {
                                        if (deltaCols != 0 || deltaRows != 0) {
                                            val p = moveProgress.value
                                            translationX = deltaCols * cellPx * p
                                            translationY = deltaRows * cellPx * p
                                            val lift = 1f + 0.09f * p
                                            scaleX = lift
                                            scaleY = lift
                                        }
                                    }

                                if (pieceSet == PieceSetId.ELITE_NATIVE) {
                                    Image(
                                        painter = painterResource(id = SpriteResources.piece(piece)),
                                        contentDescription = piece.spriteKey,
                                        contentScale = ContentScale.Fit,
                                        modifier = pieceModifier
                                    )
                                } else {
                                    Box(modifier = pieceModifier, contentAlignment = Alignment.Center) {
                                        Text(
                                            text = SpriteResources.pieceSymbol(piece.spriteKey),
                                            fontSize = 28.sp,
                                            color = if (piece.color == PieceColor.WHITE) Color.White else Color(0xFF141418)
                                        )
                                    }
                                }
                            }

                            if (isTarget) {
                                if (piece != null) {
                                    Box(
                                        modifier = Modifier
                                            .fillMaxSize(0.86f)
                                            .border(3.5.dp, Color(0xCC1F2937), CircleShape)
                                    )
                                } else {
                                    Box(
                                        modifier = Modifier
                                            .fillMaxSize(0.30f)
                                            .clip(CircleShape)
                                            .background(Color(0x991F2937))
                                    )
                                }
                            }

                            if (badgeSquare == sqName && badgeIsCorrect != null) {
                                Box(
                                    modifier = Modifier
                                        .align(Alignment.TopEnd)
                                        .padding(1.dp)
                                        .size(18.dp)
                                        .clip(RoundedCornerShape(5.dp))
                                        .background(if (badgeIsCorrect) Color(0xFF16A34A) else Color(0xFFE11D48)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = if (badgeIsCorrect) Icons.Default.Check else Icons.Default.Close,
                                        contentDescription = null,
                                        tint = Color.White,
                                        modifier = Modifier.size(12.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        if (arrows.isNotEmpty() && crop == null) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val cellW = size.width / cols.size
                val cellH = size.height / rows.size
                arrows.forEach { arrow ->
                    val fromSq = Square.fromAlgebraic(arrow.from) ?: return@forEach
                    val toSq = Square.fromAlgebraic(arrow.to) ?: return@forEach
                    val fRow = rows.indexOf(fromSq.row)
                    val fCol = cols.indexOf(fromSq.col)
                    val tRow = rows.indexOf(toSq.row)
                    val tCol = cols.indexOf(toSq.col)
                    if (fRow < 0 || fCol < 0 || tRow < 0 || tCol < 0) return@forEach

                    val start = Offset((fCol + 0.5f) * cellW, (fRow + 0.5f) * cellH)
                    val end = Offset((tCol + 0.5f) * cellW, (tRow + 0.5f) * cellH)
                    val color = Color(arrow.colorHex).copy(alpha = 0.85f)
                    val strokeW = (cellW * 0.14f).coerceAtLeast(5f)

                    if (arrow.isKnight) {
                        val mid = Offset(start.x, end.y)
                        val path = Path().apply {
                            moveTo(start.x, start.y)
                            lineTo(mid.x, mid.y)
                            lineTo(end.x, end.y)
                        }
                        drawPath(path, color = color, style = Stroke(width = strokeW, cap = StrokeCap.Round))
                    } else {
                        drawLine(color = color, start = start, end = end, strokeWidth = strokeW, cap = StrokeCap.Round)
                    }

                    val angle = atan2((end.y - (if (arrow.isKnight) end.y else start.y)), (end.x - start.x))
                    val headLen = cellW * 0.28f
                    val p1 = Offset(end.x - headLen * cos(angle - 0.55f), end.y - headLen * sin(angle - 0.55f))
                    val p2 = Offset(end.x - headLen * cos(angle + 0.55f), end.y - headLen * sin(angle + 0.55f))
                    val head = Path().apply {
                        moveTo(end.x, end.y)
                        lineTo(p1.x, p1.y)
                        lineTo(p2.x, p2.y)
                        close()
                    }
                    drawPath(head, color = color)
                }
            }
        }
    }
}
