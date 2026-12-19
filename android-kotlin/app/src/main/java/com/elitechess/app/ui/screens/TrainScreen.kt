package com.elitechess.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronLeft
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FavoriteBorder
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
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
import com.elitechess.app.data.AppState
import com.elitechess.app.data.BoardTheme
import com.elitechess.app.data.BotProfile
import com.elitechess.app.data.CoachMood
import com.elitechess.app.data.EliteCatalog
import com.elitechess.app.engine.ChessBoardState
import com.elitechess.app.engine.Square
import com.elitechess.app.ui.components.BeveledButton
import com.elitechess.app.ui.components.ButtonTone
import com.elitechess.app.ui.components.CardSurface
import com.elitechess.app.ui.components.ChessBoardView
import com.elitechess.app.ui.components.ChibiCoach
import com.elitechess.app.ui.components.SectionTitle
import com.elitechess.app.ui.theme.DisplayFont
import com.elitechess.app.ui.theme.EliteColors
import com.elitechess.app.ui.theme.MonoFont

@Composable
fun TrainScreen(
    state: AppState,
    theme: BoardTheme,
    onSolvePuzzle: (String, Int) -> Unit,
    onChallengeBot: (BotProfile) -> Unit
) {
    var puzzleIndex by remember { mutableIntStateOf(0) }
    val puzzle = EliteCatalog.puzzles[puzzleIndex]

    var boardFen by remember(puzzle.id) { mutableStateOf(puzzle.fen) }
    var selectedSq by remember(puzzle.id) { mutableStateOf<String?>(null) }
    var hearts by remember(puzzle.id) { mutableIntStateOf(3) }
    var feedback by remember(puzzle.id) { mutableStateOf<String?>(null) } // "correct", "wrong", "hint", null
    var lastFromSquare by remember(puzzle.id) { mutableStateOf<String?>(null) }
    var lastSquare by remember(puzzle.id) { mutableStateOf<String?>(null) }

    val boardState = ChessBoardState.fromFen(boardFen)
    val legalTargets = remember(selectedSq, boardFen) {
        selectedSq?.let { sq ->
            Square.fromAlgebraic(sq)?.let { s ->
                boardState.legalMoves(s).map { it.to.algebraic }
            }
        } ?: emptyList()
    }

    val handleSquareTap: (String) -> Unit = { sqName ->
        if (feedback == "correct") {
            // already solved
        } else {
            val clicked = Square.fromAlgebraic(sqName)
            if (clicked != null) {
                if (selectedSq != null && sqName in legalTargets) {
                    val fromSq = Square.fromAlgebraic(selectedSq!!)!!
                    val chosen = boardState.legalMoves(fromSq).firstOrNull { it.to == clicked }
                    if (chosen != null) {
                        val (next, rec) = boardState.applyMove(chosen)
                        boardFen = next.toFen()
                        lastFromSquare = fromSq.algebraic
                        lastSquare = sqName
                        selectedSq = null
                        if (rec.san == puzzle.solutionSan) {
                            feedback = "correct"
                            onSolvePuzzle(puzzle.id, puzzle.reward)
                        } else {
                            feedback = "wrong"
                            hearts = (hearts - 1).coerceAtLeast(0)
                        }
                    }
                } else {
                    val p = boardState.pieceAt(clicked)
                    selectedSq = if (p != null && p.color == boardState.turn) sqName else null
                }
            }
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(bottom = 16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Exact PDF-style top bar: < | progress | 3 pink hearts
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(38.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(EliteColors.BgSurface)
                        .border(1.dp, EliteColors.BorderStrong, RoundedCornerShape(12.dp))
                        .clickable {
                            puzzleIndex = (puzzleIndex - 1 + EliteCatalog.puzzles.size) % EliteCatalog.puzzles.size
                        },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.ChevronLeft, contentDescription = "Previous", tint = Color.White)
                }

                Box(
                    modifier = Modifier
                        .weight(1f)
                        .height(10.dp)
                        .clip(RoundedCornerShape(5.dp))
                        .background(Color(0xFF222129))
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxHeight()
                            .fillMaxWidth(((puzzleIndex + 1).toFloat() / EliteCatalog.puzzles.size).coerceIn(0.15f, 1f))
                            .clip(RoundedCornerShape(5.dp))
                            .background(EliteColors.RoseBorderActive)
                    )
                }

                Row(horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                    for (i in 0..2) {
                        Icon(
                            imageVector = if (i < hearts) Icons.Default.Favorite else Icons.Default.FavoriteBorder,
                            contentDescription = null,
                            tint = if (i < hearts) Color(0xFFF472B6) else EliteColors.TextMuted,
                            modifier = Modifier.size(19.dp)
                        )
                    }
                }
            }
        }

        // Puzzle title + flush transparent chibi directly above full-width board
        item {
            Column {
                Column(modifier = Modifier.padding(horizontal = 16.dp)) {
                    Text(puzzle.title, fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 19.sp, color = Color.White)
                    Text("${puzzle.theme} · Rating ${puzzle.rating} · +${puzzle.reward} \$CHESS", fontFamily = MonoFont, fontSize = 11.sp, color = EliteColors.TextSecondary)
                }
                Spacer(Modifier.height(6.dp))
                ChibiCoach(
                    mood = when (feedback) {
                        "correct" -> CoachMood.HAPPY
                        "wrong" -> CoachMood.THINKING
                        else -> CoachMood.CALM
                    },
                    text = when (feedback) {
                        "correct" -> "You found it! That move (${puzzle.solutionSan}) wins on the spot."
                        "wrong" -> "Not quite. Tap Retry and check every forcing check or capture."
                        "hint" -> puzzle.hint
                        else -> "Find the strongest move for ${if (boardState.turn == com.elitechess.app.engine.PieceColor.WHITE) "White" else "Black"}."
                    },
                    flushBottom = true,
                    modifier = Modifier.padding(horizontal = 14.dp)
                )
                ChessBoardView(
                    fen = boardFen,
                    theme = theme,
                    pieceSet = state.pieceSet,
                    interactive = true,
                    showCoords = true,
                    selectedSquare = selectedSq,
                    legalTargets = legalTargets,
                    highlightSquares = listOfNotNull(lastFromSquare, lastSquare),
                    lastMoveFrom = lastFromSquare,
                    lastMoveTo = lastSquare,
                    badgeSquare = lastSquare,
                    badgeIsCorrect = when (feedback) {
                        "correct" -> true
                        "wrong" -> false
                        else -> null
                    },
                    onSquareTap = handleSquareTap
                )
            }
        }

        // Bottom puzzle action bar
        item {
            Column(
                modifier = Modifier.padding(horizontal = 16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                when (feedback) {
                    "wrong" -> {
                        BeveledButton(
                            onClick = {
                                boardFen = puzzle.fen
                                selectedSq = null
                                lastFromSquare = null
                                lastSquare = null
                                feedback = null
                                if (hearts == 0) hearts = 3
                            },
                            tone = ButtonTone.ROSE,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text("Retry", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp, color = Color.White)
                        }
                    }
                    "correct" -> {
                        BeveledButton(
                            onClick = { puzzleIndex = (puzzleIndex + 1) % EliteCatalog.puzzles.size },
                            tone = ButtonTone.GREEN,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text("Next Puzzle →", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp, color = Color.White)
                        }
                    }
                    else -> {
                        BeveledButton(
                            onClick = { feedback = "hint" },
                            tone = ButtonTone.DARK,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Icon(Icons.Default.Lightbulb, contentDescription = null, tint = EliteColors.Warning, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Hint", fontWeight = FontWeight.Bold, fontSize = 14.sp, color = Color.White)
                        }
                    }
                }
            }
        }

        // Sparring Bots Ladder
        item {
            Column(
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 6.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                SectionTitle("Sparring Bots")
            }
        }
        items(EliteCatalog.bots) { bot ->
            CardSurface(
                modifier = Modifier
                    .padding(horizontal = 16.dp)
                    .fillMaxWidth()
                    .clickable { onChallengeBot(bot) },
                cornerRadius = 16.dp
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(Modifier.weight(1f)) {
                        Text("${bot.displayName} (${bot.rating})", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color.White)
                        Text("${bot.tier} · ${bot.style} · ${bot.bio}", fontSize = 11.sp, color = EliteColors.TextSecondary, maxLines = 2)
                    }
                    Spacer(Modifier.width(8.dp))
                    BeveledButton(onClick = { onChallengeBot(bot) }, tone = ButtonTone.ROSE) {
                        Text("Play", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = Color.White)
                    }
                }
            }
        }
    }
}
