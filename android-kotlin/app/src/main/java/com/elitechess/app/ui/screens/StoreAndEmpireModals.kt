package com.elitechess.app.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.elitechess.app.R
import com.elitechess.app.data.AppState
import com.elitechess.app.data.BoardTheme
import com.elitechess.app.data.EliteCatalog
import com.elitechess.app.data.PieceSetId
import com.elitechess.app.ui.components.BeveledButton
import com.elitechess.app.ui.components.ButtonTone
import com.elitechess.app.ui.components.CardSurface
import com.elitechess.app.ui.components.ChessBoardView
import com.elitechess.app.ui.theme.DisplayFont
import com.elitechess.app.ui.theme.EliteColors
import com.elitechess.app.ui.theme.MonoFont

@Composable
fun RoyalStoreModal(
    state: AppState,
    onSelectTheme: (BoardTheme) -> Unit,
    onSelectPieceSet: (PieceSetId) -> Unit,
    onClose: () -> Unit
) {
    val previewFen = "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3"
    Dialog(onDismissRequest = onClose, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(EliteColors.BgCanvas)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(EliteColors.BgSurface)
                    .padding(horizontal = 18.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column {
                    Text("Royal Store", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 19.sp, color = Color.White)
                    Text("Balance: ${state.balance} \$CHESS", fontFamily = MonoFont, fontSize = 11.sp, color = EliteColors.TextSecondary)
                }
                Icon(Icons.Default.Close, contentDescription = "Close", tint = Color.White, modifier = Modifier.clickable { onClose() })
            }

            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                item {
                    Text("Chess Piece Theme", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp, color = Color.White)
                }
                item {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        listOf(
                            Triple(PieceSetId.ELITE_NATIVE, "Elite Native", "Bold flat-2D stickers"),
                            Triple(PieceSetId.CLASSIC_VECTOR, "Classic Vector", "Minimal glyphs")
                        ).forEach { (id, title, desc) ->
                            val active = state.pieceSet == id
                            Column(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(if (active) EliteColors.RoseSelectedCard else EliteColors.BgSurface)
                                    .border(1.5.dp, if (active) EliteColors.RoseBorderActive else EliteColors.BorderSubtle, RoundedCornerShape(16.dp))
                                    .clickable { onSelectPieceSet(id) }
                                    .padding(12.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Text(title, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp, color = Color.White)
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(EliteColors.RosePrimary)
                                        .padding(6.dp),
                                    horizontalArrangement = Arrangement.SpaceEvenly
                                ) {
                                    Image(painter = painterResource(id = R.drawable.piece_wk), contentDescription = null, modifier = Modifier.size(22.dp))
                                    Image(painter = painterResource(id = R.drawable.piece_bn), contentDescription = null, modifier = Modifier.size(22.dp))
                                    Image(painter = painterResource(id = R.drawable.piece_wq), contentDescription = null, modifier = Modifier.size(22.dp))
                                }
                                Text(desc, fontSize = 11.sp, color = EliteColors.TextSecondary)
                            }
                        }
                    }
                }

                item {
                    Text("Board Themes", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp, color = Color.White)
                }

                items(EliteCatalog.boardThemes) { t ->
                    val owned = t.id in state.unlockedThemeIds
                    val active = t.id == state.activeThemeId
                    CardSurface(
                        modifier = Modifier.fillMaxWidth(),
                        cornerRadius = 18.dp,
                        bgColor = if (active) EliteColors.RoseSelectedCard else EliteColors.BgSurface,
                        borderColor = if (active) EliteColors.RoseBorderActive else EliteColors.BorderSubtle
                    ) {
                        Row(
                            modifier = Modifier.padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(92.dp)
                                    .clip(RoundedCornerShape(12.dp))
                            ) {
                                ChessBoardView(fen = previewFen, theme = t, pieceSet = state.pieceSet)
                            }
                            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text(t.name, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color.White)
                                Text(t.description, fontSize = 11.sp, color = EliteColors.TextSecondary, maxLines = 2)
                                BeveledButton(
                                    onClick = { onSelectTheme(t) },
                                    tone = if (active) ButtonTone.GREEN else if (owned) ButtonTone.DARK else ButtonTone.ROSE,
                                    enabled = owned || state.balance >= t.cost,
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Text(
                                        text = if (active) "Equipped" else if (owned) "Equip" else "Unlock · ${t.cost}",
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 12.sp,
                                        color = Color.White
                                    )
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
fun EmpireModal(
    state: AppState,
    onUpgradeTile: (String) -> Unit,
    onClose: () -> Unit
) {
    val totalRate = state.empireTiles.sumOf { it.level * it.baseRate }
    Dialog(onDismissRequest = onClose, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(EliteColors.BgCanvas)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(EliteColors.BgSurface)
                    .padding(horizontal = 18.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column {
                    Text("Chess Empire", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 19.sp, color = Color.White)
                    Text("$totalRate / hr · ${state.balance} \$CHESS", fontFamily = MonoFont, fontSize = 11.sp, color = EliteColors.TextSecondary)
                }
                Icon(Icons.Default.Close, contentDescription = "Close", tint = Color.White, modifier = Modifier.clickable { onClose() })
            }

            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(state.empireTiles) { tile ->
                    val cost = tile.upgradeCost + tile.level * 180
                    CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 18.dp) {
                        Row(
                            modifier = Modifier.padding(16.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text("${tile.name}  Lv ${tile.level}", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color.White)
                                Text(tile.description, fontSize = 11.sp, color = EliteColors.TextSecondary)
                                Text("+${tile.baseRate} / hr per level", fontFamily = MonoFont, fontSize = 10.sp, color = EliteColors.RoseAccent)
                            }
                            BeveledButton(
                                onClick = { onUpgradeTile(tile.id) },
                                enabled = state.balance >= cost,
                                tone = ButtonTone.ROSE
                            ) {
                                Text("$cost", fontFamily = MonoFont, fontWeight = FontWeight.ExtraBold, fontSize = 12.sp, color = Color.White)
                            }
                        }
                    }
                }
            }
        }
    }
}
