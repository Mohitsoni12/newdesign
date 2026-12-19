package com.elitechess.app.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.Flag
import androidx.compose.material.icons.filled.FlipCameraAndroid
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Undo
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.elitechess.app.R
import com.elitechess.app.data.BoardTheme
import com.elitechess.app.data.BotProfile
import com.elitechess.app.data.PieceSetId
import com.elitechess.app.engine.BotAi
import com.elitechess.app.engine.ChessBoardState
import com.elitechess.app.engine.GameStatus
import com.elitechess.app.engine.MoveRecord
import com.elitechess.app.engine.PieceColor
import com.elitechess.app.engine.PieceType
import com.elitechess.app.engine.Square
import com.elitechess.app.ui.components.BeveledButton
import com.elitechess.app.ui.components.ButtonTone
import com.elitechess.app.ui.components.ChessBoardView
import com.elitechess.app.ui.components.SpriteResources
import com.elitechess.app.ui.theme.DisplayFont
import com.elitechess.app.ui.theme.EliteColors
import com.elitechess.app.ui.theme.MonoFont
import com.elitechess.app.utils.SoundFx
import kotlinx.coroutines.delay

@Composable
fun PlayArenaScreen(
    bot: BotProfile,
    theme: BoardTheme,
    pieceSet: PieceSetId,
    soundEnabled: Boolean,
    onExit: () -> Unit,
    onFinishGame: (String, Int, String, Int) -> Unit
) {
    var board by remember(bot.id) { mutableStateOf(ChessBoardState.fromFen(ChessBoardState.START_FEN)) }
    val historyFens = remember(bot.id) { mutableStateListOf(ChessBoardState.START_FEN) }
    val moveRecords = remember(bot.id) { mutableStateListOf<MoveRecord>() }
    var selectedSq by remember { mutableStateOf<String?>(null) }
    var flipped by remember { mutableStateOf(false) }
    var lastMoveFrom by remember { mutableStateOf<String?>(null) }
    var lastMoveTo by remember { mutableStateOf<String?>(null) }
    var gameResult by remember { mutableStateOf<String?>(null) } // "win", "loss", "draw"
    var gameReason by remember { mutableStateOf("") }
    var gameReward by remember { mutableStateOf(0) }
    var inspectingBoard by remember { mutableStateOf(false) }
    var pendingPromoTarget by remember { mutableStateOf<Pair<Square, Square>?>(null) }

    val lastMoveSquares = remember(lastMoveFrom, lastMoveTo) {
        listOfNotNull(lastMoveFrom, lastMoveTo)
    }

    val legalTargets = remember(selectedSq, board) {
        selectedSq?.let { sq ->
            Square.fromAlgebraic(sq)?.let { s ->
                board.legalMoves(s).map { it.to.algebraic }.distinct()
            }
        } ?: emptyList()
    }

    fun resetMatch() {
        board = ChessBoardState.fromFen(ChessBoardState.START_FEN)
        historyFens.clear()
        historyFens.add(ChessBoardState.START_FEN)
        moveRecords.clear()
        selectedSq = null
        lastMoveFrom = null
        lastMoveTo = null
        gameResult = null
        gameReason = ""
        gameReward = 0
        inspectingBoard = false
        SoundFx.play("tap", soundEnabled)
    }

    fun finalizeIfEnded(next: ChessBoardState) {
        val status = next.status()
        if (status == GameStatus.CHECKMATE) {
            val userWon = next.turn == PieceColor.BLACK
            val res = if (userWon) "win" else "loss"
            val reward = if (userWon) 80 else 15
            gameResult = res
            gameReason = "Checkmate!"
            gameReward = reward
            inspectingBoard = false
            SoundFx.play(if (userWon) "win" else "wrong", soundEnabled)
            onFinishGame(res, reward, bot.username, moveRecords.size)
        } else if (status == GameStatus.STALEMATE) {
            gameResult = "draw"
            gameReason = "Stalemate"
            gameReward = 35
            inspectingBoard = false
            SoundFx.play("tap", soundEnabled)
            onFinishGame("draw", 35, bot.username, moveRecords.size)
        }
    }

    // Bot responds automatically on Black's turn
    LaunchedEffect(board, gameResult) {
        if (gameResult == null && board.turn == PieceColor.BLACK) {
            delay(440)
            val botMove = BotAi.chooseMove(board, bot.blunderRate)
            if (botMove != null) {
                val (next, rec) = board.applyMove(botMove)
                board = next
                historyFens.add(next.toFen())
                moveRecords.add(rec)
                lastMoveFrom = botMove.from.algebraic
                lastMoveTo = botMove.to.algebraic
                SoundFx.play(if (botMove.isCapture) "capture" else "move", soundEnabled)
                finalizeIfEnded(next)
            } else {
                finalizeIfEnded(board)
            }
        }
    }

    fun executePlayerMove(from: Square, to: Square, promo: PieceType? = null) {
        val chosen = board.legalMoves(from).firstOrNull {
            it.to == to && (promo == null || it.promotion == promo)
        } ?: return
        val (next, rec) = board.applyMove(chosen)
        board = next
        historyFens.add(next.toFen())
        moveRecords.add(rec)
        lastMoveFrom = from.algebraic
        lastMoveTo = to.algebraic
        selectedSq = null
        SoundFx.play(if (chosen.isCapture) "capture" else "move", soundEnabled)
        finalizeIfEnded(next)
    }

    Box(modifier = Modifier.fillMaxSize().background(EliteColors.BgCanvas)) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding(),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            // Top opponent bar
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Image(
                        painter = painterResource(id = SpriteResources.rankBadge(bot.tier)),
                        contentDescription = bot.tier,
                        modifier = Modifier.size(38.dp)
                    )
                    Column {
                        Text(
                            "${bot.displayName} (${bot.rating})",
                            fontFamily = DisplayFont,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 17.sp,
                            color = Color.White
                        )
                        Text(
                            text = when {
                                gameResult != null -> "$gameReason · ${gameResult!!.uppercase()}"
                                board.turn == PieceColor.BLACK -> "Thinking..."
                                board.status() == GameStatus.CHECK -> "Your turn · Check!"
                                else -> "Your turn (White)"
                            },
                            fontSize = 12.sp,
                            color = if (board.status() == GameStatus.CHECK || gameResult != null) {
                                EliteColors.RoseAccent
                            } else {
                                EliteColors.TextSecondary
                            }
                        )
                    }
                }
                Box(
                    modifier = Modifier
                        .size(38.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(EliteColors.BgSurface)
                        .border(1.dp, EliteColors.BorderStrong, RoundedCornerShape(12.dp))
                        .clickable { onExit() },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.Close, contentDescription = "Exit", tint = Color.White)
                }
            }

            // Move history strip
            LazyRow(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                itemsIndexed(moveRecords) { idx, rec ->
                    val label = if (idx % 2 == 0) "${idx / 2 + 1}.${rec.san}" else rec.san
                    Text(
                        text = label,
                        fontFamily = MonoFont,
                        fontSize = 12.sp,
                        color = EliteColors.TextSecondary,
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(EliteColors.BgSurface)
                            .padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }
            }

            Spacer(Modifier.height(6.dp))

            // Full-width native interactive chessboard with smooth glide animation
            ChessBoardView(
                fen = board.toFen(),
                theme = theme,
                pieceSet = pieceSet,
                flipped = flipped,
                interactive = gameResult == null && board.turn == PieceColor.WHITE,
                showCoords = true,
                selectedSquare = selectedSq,
                legalTargets = legalTargets,
                highlightSquares = lastMoveSquares,
                lastMoveFrom = lastMoveFrom,
                lastMoveTo = lastMoveTo,
                onSquareTap = { sqName ->
                    val clicked = Square.fromAlgebraic(sqName) ?: return@ChessBoardView
                    if (selectedSq != null && sqName in legalTargets) {
                        val fromSq = Square.fromAlgebraic(selectedSq!!)!!
                        val matches = board.legalMoves(fromSq).filter { it.to == clicked }
                        if (matches.any { it.promotion != null }) {
                            pendingPromoTarget = fromSq to clicked
                        } else {
                            executePlayerMove(fromSq, clicked)
                        }
                    } else {
                        val p = board.pieceAt(clicked)
                        selectedSq = if (p != null && p.color == PieceColor.WHITE) sqName else null
                    }
                }
            )

            // Bottom controls
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                BeveledButton(onClick = { flipped = !flipped }, tone = ButtonTone.DARK, modifier = Modifier.weight(1f)) {
                    Icon(Icons.Default.FlipCameraAndroid, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                    Text(" Flip", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = Color.White)
                }
                BeveledButton(
                    onClick = {
                        if (historyFens.size >= 3 && gameResult == null) {
                            repeat(2) {
                                historyFens.removeAt(historyFens.lastIndex)
                                if (moveRecords.isNotEmpty()) moveRecords.removeAt(moveRecords.lastIndex)
                            }
                            board = ChessBoardState.fromFen(historyFens.last())
                            selectedSq = null
                            lastMoveFrom = null
                            lastMoveTo = null
                        }
                    },
                    tone = ButtonTone.DARK,
                    enabled = historyFens.size >= 3 && gameResult == null,
                    modifier = Modifier.weight(1f)
                ) {
                    Icon(Icons.Default.Undo, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                    Text(" Undo", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = Color.White)
                }
                if (gameResult != null && inspectingBoard) {
                    BeveledButton(
                        onClick = { inspectingBoard = false },
                        tone = ButtonTone.ROSE,
                        modifier = Modifier.weight(1.2f)
                    ) {
                        Icon(Icons.Default.EmojiEvents, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                        Text(" Result", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = Color.White)
                    }
                } else {
                    BeveledButton(
                        onClick = {
                            if (gameResult == null) {
                                gameResult = "loss"
                                gameReason = "Resigned"
                                gameReward = 10
                                inspectingBoard = false
                                SoundFx.play("wrong", soundEnabled)
                                onFinishGame("loss", 10, bot.username, moveRecords.size)
                            } else {
                                resetMatch()
                            }
                        },
                        tone = if (gameResult == null) ButtonTone.RED else ButtonTone.ROSE,
                        modifier = Modifier.weight(1f)
                    ) {
                        Icon(
                            if (gameResult == null) Icons.Default.Flag else Icons.Default.Refresh,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(16.dp)
                        )
                        Text(
                            if (gameResult == null) " Resign" else " New",
                            fontWeight = FontWeight.Bold,
                            fontSize = 12.sp,
                            color = Color.White
                        )
                    }
                }
            }
        }
    }

    // Celebratory Checkmate / Victory / Defeat / Draw Dialog
    val activeResult = gameResult
    if (activeResult != null && !inspectingBoard) {
        val isWin = activeResult == "win"
        val isDraw = activeResult == "draw"
        val isCheckmate = gameReason.contains("checkmate", ignoreCase = true)
        val headline = when {
            isCheckmate && isWin -> "Checkmate! You Win"
            isCheckmate -> "Checkmate! You Lost"
            isWin -> "Victory!"
            isDraw -> "Match Drawn"
            else -> "Defeat"
        }
        val headerTop = when {
            isWin -> Color(0xFF173624)
            isDraw -> Color(0xFF2B1921)
            else -> Color(0xFF3A141C)
        }
        val borderTint = when {
            isWin -> Color(0xFF4ADE80).copy(alpha = 0.55f)
            isDraw -> EliteColors.RoseBorderActive
            else -> Color(0xFFF87171).copy(alpha = 0.55f)
        }
        val chibiDrawable = when {
            isWin -> R.drawable.chibi_happy
            isDraw -> R.drawable.chibi_calm
            else -> R.drawable.chibi_thinking
        }

        Dialog(
            onDismissRequest = { inspectingBoard = true },
            properties = DialogProperties(usePlatformDefaultWidth = false)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp)
                    .clip(RoundedCornerShape(28.dp))
                    .background(EliteColors.BgSurface)
                    .border(1.5.dp, borderTint, RoundedCornerShape(28.dp))
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(Brush.verticalGradient(listOf(headerTop, EliteColors.BgSurface)))
                            .padding(horizontal = 20.dp, vertical = 22.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(92.dp)
                                .clip(CircleShape)
                                .background(EliteColors.BgCanvas.copy(alpha = 0.72f))
                                .border(1.dp, Color.White.copy(alpha = 0.14f), CircleShape),
                            contentAlignment = Alignment.BottomCenter
                        ) {
                            Image(
                                painter = painterResource(id = chibiDrawable),
                                contentDescription = null,
                                contentScale = ContentScale.Fit,
                                modifier = Modifier.size(84.dp)
                            )
                        }

                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(50))
                                .background(Color.Black.copy(alpha = 0.42f))
                                .border(1.dp, Color.White.copy(alpha = 0.12f), RoundedCornerShape(50))
                                .padding(horizontal = 12.dp, vertical = 4.dp)
                        ) {
                            Text(
                                text = gameReason.uppercase(),
                                fontSize = 11.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = Color(0xFFF5D8DC)
                            )
                        }

                        Text(
                            text = headline,
                            fontFamily = DisplayFont,
                            fontWeight = FontWeight.Black,
                            fontSize = 24.sp,
                            color = Color.White,
                            textAlign = TextAlign.Center
                        )

                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Image(
                                painter = painterResource(id = SpriteResources.rankBadge(bot.tier)),
                                contentDescription = null,
                                modifier = Modifier.size(20.dp)
                            )
                            Text(
                                text = "vs ${bot.username} (${bot.rating})",
                                fontSize = 12.sp,
                                color = EliteColors.TextSecondary
                            )
                        }
                    }

                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 20.dp, vertical = 16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Column(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(EliteColors.BgElevated)
                                    .border(1.dp, EliteColors.BorderSubtle, RoundedCornerShape(16.dp))
                                    .padding(vertical = 12.dp),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Text("Moves", fontSize = 11.sp, color = EliteColors.TextSecondary)
                                Text(
                                    "${maxOf(1, (moveRecords.size + 1) / 2)}",
                                    fontFamily = MonoFont,
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 20.sp,
                                    color = Color.White
                                )
                            }
                            Column(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(EliteColors.BgElevated)
                                    .border(1.dp, EliteColors.RoseBorderActive.copy(alpha = 0.5f), RoundedCornerShape(16.dp))
                                    .padding(vertical = 12.dp),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Text("Reward", fontSize = 11.sp, color = EliteColors.TextSecondary)
                                Text(
                                    "+$gameReward",
                                    fontFamily = MonoFont,
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 20.sp,
                                    color = EliteColors.RoseAccent
                                )
                            }
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            BeveledButton(
                                onClick = onExit,
                                tone = ButtonTone.DARK,
                                modifier = Modifier.weight(1f)
                            ) {
                                Text("Home", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color.White)
                            }
                            BeveledButton(
                                onClick = { resetMatch() },
                                tone = ButtonTone.ROSE,
                                modifier = Modifier.weight(1f)
                            ) {
                                Text("Play Again", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color.White)
                            }
                        }

                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .clickable { inspectingBoard = true }
                                .padding(vertical = 8.dp),
                            horizontalArrangement = Arrangement.Center,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(Icons.Default.Visibility, contentDescription = null, tint = EliteColors.TextSecondary, modifier = Modifier.size(15.dp))
                            Text("  Inspect Final Position", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = EliteColors.TextSecondary)
                        }
                    }
                }
            }
        }
    }

    // Pawn promotion dialog
    pendingPromoTarget?.let { (fromSq, toSq) ->
        AlertDialog(
            onDismissRequest = { pendingPromoTarget = null },
            containerColor = EliteColors.BgSurface,
            title = { Text("Promote Pawn", color = Color.White, fontWeight = FontWeight.Bold) },
            text = {
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    listOf(PieceType.QUEEN, PieceType.ROOK, PieceType.BISHOP, PieceType.KNIGHT).forEach { pt ->
                        BeveledButton(
                            onClick = {
                                pendingPromoTarget = null
                                executePlayerMove(fromSq, toSq, pt)
                            },
                            tone = ButtonTone.DARK
                        ) {
                            Text(pt.sanLetter, fontWeight = FontWeight.ExtraBold, color = Color.White)
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { pendingPromoTarget = null }) {
                    Text("Cancel", color = EliteColors.TextSecondary)
                }
            }
        )
    }
}
