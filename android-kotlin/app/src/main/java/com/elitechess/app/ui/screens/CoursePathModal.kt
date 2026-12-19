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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.ChevronLeft
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.elitechess.app.data.BoardTheme
import com.elitechess.app.data.EliteCatalog
import com.elitechess.app.data.PathNode
import com.elitechess.app.data.PieceSetId
import com.elitechess.app.ui.components.BeveledButton
import com.elitechess.app.ui.components.ButtonTone
import com.elitechess.app.ui.components.CardSurface
import com.elitechess.app.ui.components.ChessBoardView
import com.elitechess.app.ui.components.ChibiCoach
import com.elitechess.app.ui.theme.DisplayFont
import com.elitechess.app.ui.theme.EliteColors
import com.elitechess.app.ui.theme.MonoFont

@Composable
fun CoursePathModal(
    theme: BoardTheme,
    pieceSet: PieceSetId,
    completedNodeIds: List<String>,
    onCompleteNode: (String, Int) -> Unit,
    onResetPath: () -> Unit,
    onClose: () -> Unit
) {
    var activeNode by remember { mutableStateOf<PathNode?>(null) }
    var stepIndex by remember { mutableIntStateOf(0) }

    Dialog(
        onDismissRequest = onClose,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(EliteColors.BgCanvas)
                .statusBarsPadding()
                .navigationBarsPadding()
        ) {
            val node = activeNode
            if (node == null) {
                // Vertical S-curve Course Path map
                Column(modifier = Modifier.fillMaxSize()) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 16.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text("Learn to play", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 20.sp, color = Color.White)
                            Text("Tap any lesson node to launch coach mode", fontSize = 12.sp, color = EliteColors.TextSecondary)
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Box(
                                modifier = Modifier
                                    .size(38.dp)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(EliteColors.BgSurface)
                                    .clickable { onResetPath() },
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.Refresh, contentDescription = "Reset path", tint = EliteColors.TextSecondary, modifier = Modifier.size(18.dp))
                            }
                            Box(
                                modifier = Modifier
                                    .size(38.dp)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(EliteColors.BgSurface)
                                    .clickable { onClose() },
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.Close, contentDescription = "Close", tint = Color.White)
                            }
                        }
                    }

                    LazyColumn(
                        modifier = Modifier.fillMaxSize(),
                        contentPadding = PaddingValues(horizontal = 20.dp, vertical = 16.dp),
                        verticalArrangement = Arrangement.spacedBy(22.dp)
                    ) {
                        EliteCatalog.courseUnits.forEach { unit ->
                            item {
                                CardSurface(
                                    modifier = Modifier.fillMaxWidth(),
                                    cornerRadius = 18.dp,
                                    bgColor = EliteColors.RoseSelectedCard,
                                    borderColor = EliteColors.RoseBorderActive
                                ) {
                                    Column(Modifier.padding(14.dp)) {
                                        Text(unit.chapterLabel.uppercase(), fontFamily = MonoFont, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = EliteColors.RoseAccent)
                                        Text(unit.title, fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 17.sp, color = Color.White)
                                    }
                                }
                            }
                            unit.nodes.forEach { n ->
                                item {
                                    val completed = n.id in completedNodeIds
                                    Box(
                                        modifier = Modifier.fillMaxWidth(),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Column(
                                            horizontalAlignment = Alignment.CenterHorizontally,
                                            modifier = Modifier
                                                .offset(x = (n.offset * 52).dp)
                                                .clickable {
                                                    activeNode = n
                                                    stepIndex = 0
                                                }
                                        ) {
                                            Box(
                                                modifier = Modifier
                                                    .size(72.dp)
                                                    .clip(CircleShape)
                                                    .background(if (completed) Color(0xFF16A34A) else EliteColors.RosePrimary)
                                                    .border(4.dp, if (completed) Color(0xFF4ADE80) else EliteColors.RoseAccent, CircleShape),
                                                contentAlignment = Alignment.Center
                                            ) {
                                                Icon(
                                                    imageVector = if (completed) Icons.Default.Check else Icons.Default.PlayArrow,
                                                    contentDescription = n.title,
                                                    tint = Color.White,
                                                    modifier = Modifier.size(30.dp)
                                                )
                                            }
                                            Spacer(Modifier.height(6.dp))
                                            Text(n.title, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = Color.White)
                                            Text("+${n.reward} \$CHESS", fontFamily = MonoFont, fontSize = 10.sp, color = EliteColors.RoseAccent)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            } else {
                // Interactive step-by-step coach lesson player with flush transparent chibi
                val step = node.steps[stepIndex.coerceIn(0, node.steps.lastIndex)]
                val isLast = stepIndex >= node.steps.lastIndex

                Column(
                    modifier = Modifier.fillMaxSize(),
                    verticalArrangement = Arrangement.SpaceBetween
                ) {
                    Column {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 16.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(38.dp)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(EliteColors.BgSurface)
                                    .clickable { activeNode = null },
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.ChevronLeft, contentDescription = "Back", tint = Color.White)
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
                                        .fillMaxWidth((stepIndex + 1).toFloat() / node.steps.size)
                                        .clip(RoundedCornerShape(5.dp))
                                        .background(EliteColors.RoseBorderActive)
                                )
                            }
                            Text(
                                text = "${stepIndex + 1}/${node.steps.size}",
                                fontFamily = MonoFont,
                                fontSize = 12.sp,
                                color = EliteColors.TextSecondary
                            )
                        }

                        Text(
                            text = step.title,
                            fontFamily = DisplayFont,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 19.sp,
                            color = Color.White,
                            modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp)
                        )

                        ChibiCoach(
                            mood = step.mood,
                            text = step.text,
                            highlight = step.highlight,
                            flushBottom = true,
                            modifier = Modifier.padding(horizontal = 14.dp)
                        )

                        ChessBoardView(
                            fen = step.fen,
                            theme = theme,
                            pieceSet = pieceSet,
                            showCoords = true,
                            openRings = step.openRings,
                            highlightSquares = step.highlightSquares,
                            arrows = step.arrows
                        )
                    }

                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 16.dp, vertical = 14.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        TextButton(onClick = {
                            onCompleteNode(node.id, node.reward)
                            activeNode = null
                        }) {
                            Text("Skip", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = EliteColors.RoseAccent)
                        }
                        BeveledButton(
                            onClick = {
                                if (isLast) {
                                    onCompleteNode(node.id, node.reward)
                                    activeNode = null
                                } else {
                                    stepIndex++
                                }
                            },
                            tone = ButtonTone.ROSE,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(step.ctaLabel, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp, color = Color.White)
                        }
                    }
                }
            }
        }
    }
}
