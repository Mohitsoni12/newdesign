package com.elitechess.app.ui.screens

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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.FlipCameraAndroid
import androidx.compose.material.icons.filled.Flag
import androidx.compose.material.icons.filled.Undo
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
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
    var lastMoveSquares by remember { mutableStateOf<List<String>>(emptyList()) }
    var gameResult by remember { mutableStateOf<String?>(null) } // "win", "loss", "draw"
    var pendingPromoTarget by remember { mutableStateOf<Pair<Square, Square>?>(null) }

    val legalTargets = remember(selectedSq, board) {
        selectedSq?.let { sq ->
            Square.fromAlgebraic(sq)?.let { s ->
                board.legalMoves(s).map { it.to.algebraic }.distinct()
            }
        } ?: emptyList()
    }

    fun finalizeIfEnded(next: ChessBoardState) {
        val status = next.status()
        if (status == GameStatus.CHECKMATE) {
            val userWon = next.turn == PieceColor.BLACK
            gameResult = if (userWon) "win" else "loss"
            val reward = if (userWon) 75 else 15
            onFinishGame(gameResult!!, reward, bot.username, moveRecords.size)
        } else if (status == GameStatus.STALEMATE) {
            gameResult = "draw"
            onFinishGame("draw", 35, bot.username, moveRecords.size)
        }
    }

    // Bot responds automatically on Black's turn
    LaunchedEffect(board, gameResult) {
        if (gameResult == null && board.turn == PieceColor.BLACK) {
            delay(420)
            val botMove = BotAi.chooseMove(board, bot.blunderRate)
            if (botMove != null) {
                val (next, rec) = board.applyMove(botMove)
                board = next
                historyFens.add(next.toFen())
                moveRecords.add(rec)
                lastMoveSquares = listOf(botMove.from.algebraic, botMove.to.algebraic)
                SoundFx.play(if (botMove.isCapture) "capture" else "move", soundEnabled)
                finalizeIfEnded(next)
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
        lastMoveSquares = listOf(from.algebraic, to.algebraic)
        selectedSq = null
        SoundFx.play(if (chosen.isCapture) "capture" else "move", soundEnabled)
        finalizeIfEnded(next)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EliteColors.BgCanvas)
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
            Column {
                Text("${bot.displayName} (${bot.rating})", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 17.sp, color = Color.White)
                Text(
                    text = when {
                        gameResult != null -> "Match finished: ${gameResult!!.uppercase()}"
                        board.turn == PieceColor.BLACK -> "Thinking..."
                        board.status() == GameStatus.CHECK -> "Your turn · Check!"
                        else -> "Your turn (White)"
                    },
                    fontSize = 12.sp,
                    color = if (board.status() == GameStatus.CHECK) EliteColors.RoseAccent else EliteColors.TextSecondary
                )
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

        // Full-width native interactive chessboard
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
                        lastMoveSquares = emptyList()
                    }
                },
                tone = ButtonTone.DARK,
                enabled = historyFens.size >= 3 && gameResult == null,
                modifier = Modifier.weight(1f)
            ) {
                Icon(Icons.Default.Undo, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                Text(" Undo", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = Color.White)
            }
            BeveledButton(
                onClick = {
                    if (gameResult == null) {
                        gameResult = "loss"
                        onFinishGame("loss", 10, bot.username, moveRecords.size)
                    } else {
                        onExit()
                    }
                },
                tone = if (gameResult == null) ButtonTone.RED else ButtonTone.ROSE,
                modifier = Modifier.weight(1f)
            ) {
                Icon(Icons.Default.Flag, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                Text(if (gameResult == null) " Resign" else " Done", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = Color.White)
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
