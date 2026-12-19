package com.elitechess.app.ui.screens

import android.content.Intent
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ChevronLeft
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.MoreHoriz
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.QrCode
import androidx.compose.material.icons.filled.QrCodeScanner
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.VolumeOff
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.elitechess.app.R
import com.elitechess.app.data.AppState
import com.elitechess.app.data.AvatarConfig
import com.elitechess.app.data.EliteCatalog
import com.elitechess.app.data.FriendEntry
import com.elitechess.app.data.PieceSetId
import com.elitechess.app.ui.components.AvatarRenderer
import com.elitechess.app.ui.components.AvatarStudioModal
import com.elitechess.app.ui.components.BeveledButton
import com.elitechess.app.ui.components.ButtonTone
import com.elitechess.app.ui.components.CardSurface
import com.elitechess.app.ui.components.QRCodeCardMatrix
import com.elitechess.app.ui.components.SpriteResources
import com.elitechess.app.ui.theme.DisplayFont
import com.elitechess.app.ui.theme.EliteColors
import com.elitechess.app.ui.theme.MonoFont

private enum class ProfileMode {
    MAIN, FRIENDS, SETTINGS, ACHIEVEMENTS
}

private data class AchievementUi(
    val id: String,
    val title: String,
    val subtitle: String,
    val count: Int
)

@Composable
fun ProfileModal(
    state: AppState,
    onClose: () -> Unit,
    onUpdateUsername: (String) -> Unit,
    onUpdateAvatarAndUsername: (AvatarConfig, String) -> Unit,
    onAddFriend: (FriendEntry) -> Unit,
    onRemoveFriend: (String) -> Unit,
    onToggleEquipBadge: (String) -> Unit,
    onSelectPieceSet: (PieceSetId) -> Unit,
    onToggleSound: () -> Unit,
    onResetAccount: () -> Unit,
    onNotify: (String) -> Unit
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current

    var mode by remember { mutableStateOf(ProfileMode.MAIN) }
    var showAvatarStudio by remember { mutableStateOf(false) }
    var showEditName by remember { mutableStateOf(false) }
    var draftName by remember(state.username) { mutableStateOf(state.username) }
    var showShareQR by remember { mutableStateOf(false) }
    var searchOpen by remember { mutableStateOf(false) }
    var searchQuery by remember { mutableStateOf("") }
    var contactOpen by remember { mutableStateOf(false) }
    var contactEmail by remember { mutableStateOf("") }
    var confirmDelete by remember { mutableStateOf(false) }

    val achievements = remember(state.streak, state.solvedPuzzleIds.size, state.completedNodeIds.size, state.recentMatches.size) {
        listOf(
            AchievementUi("ach-flame", "My brightest flame", "${state.streak} day training streak", maxOf(1, state.streak / 3)),
            AchievementUi("ach-rook", "My busiest month", "${state.recentMatches.size + state.solvedPuzzleIds.size} games & drills", maxOf(1, minOf(9, state.solvedPuzzleIds.size))),
            AchievementUi("ach-crown", "Academy tactician", "${state.completedNodeIds.size} course drills cleared", maxOf(1, state.completedNodeIds.size))
        )
    }

    val recentPoints = state.recentMatches.sumOf { it.reward } + state.solvedPuzzleIds.size * 25 + state.completedNodeIds.size * 30
    val bestStreak = maxOf(state.streak, 6)
    val shareUrl = "https://elitechess.xyz/@${state.username}"

    fun launchNativeShare() {
        val sendIntent = Intent().apply {
            action = Intent.ACTION_SEND
            putExtra(Intent.EXTRA_TEXT, "Add me as a friend on EliteChess! @${state.username}\n$shareUrl")
            type = "text/plain"
        }
        context.startActivity(Intent.createChooser(sendIntent, "Share my profile"))
    }

    Dialog(onDismissRequest = onClose, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(EliteColors.BgCanvas)
                .statusBarsPadding()
                .navigationBarsPadding()
        ) {
            when (mode) {
                ProfileMode.MAIN -> {
                    LazyColumn(modifier = Modifier.fillMaxSize()) {
                        // Custom pastel header matching PDF Page 3 & Avatar Studio
                        item {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .background(Color(state.avatarConfig.bgHex))
                                    .padding(horizontal = 18.dp, vertical = 16.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                                        modifier = Modifier.weight(1f)
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .size(38.dp)
                                                .clip(RoundedCornerShape(12.dp))
                                                .background(Color.White.copy(alpha = 0.85f))
                                                .border(1.dp, Color.Black.copy(alpha = 0.12f), RoundedCornerShape(12.dp))
                                                .clickable { onClose() },
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Icon(Icons.Default.ChevronLeft, contentDescription = "Back", tint = EliteColors.BlushInk)
                                        }
                                        Text(
                                            text = state.username,
                                            fontFamily = DisplayFont,
                                            fontWeight = FontWeight.ExtraBold,
                                            fontSize = 19.sp,
                                            color = EliteColors.BlushInk,
                                            modifier = Modifier.clickable {
                                                draftName = state.username
                                                showEditName = true
                                            }
                                        )
                                    }

                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Box(
                                            modifier = Modifier
                                                .size(38.dp)
                                                .clip(RoundedCornerShape(12.dp))
                                                .background(Color.White.copy(alpha = 0.80f))
                                                .clickable { showAvatarStudio = true },
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Icon(Icons.Default.Edit, contentDescription = "Customize avatar", tint = EliteColors.BlushInk, modifier = Modifier.size(18.dp))
                                        }
                                        Box(
                                            modifier = Modifier
                                                .size(38.dp)
                                                .clip(RoundedCornerShape(12.dp))
                                                .background(Color.White.copy(alpha = 0.80f))
                                                .clickable { mode = ProfileMode.SETTINGS },
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Icon(Icons.Default.Settings, contentDescription = "Settings", tint = EliteColors.BlushInk, modifier = Modifier.size(20.dp))
                                        }
                                    }
                                }

                                Spacer(Modifier.height(16.dp))

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    // 2x2 mini rook-knight board badge
                                    Column(
                                        modifier = Modifier
                                            .size(72.dp)
                                            .clip(RoundedCornerShape(16.dp))
                                            .border(2.dp, EliteColors.RosePrimary.copy(alpha = 0.35f), RoundedCornerShape(16.dp))
                                    ) {
                                        Row(Modifier.weight(1f)) {
                                            Box(Modifier.weight(1f).fillMaxSize().background(Color(0xFFFFF6F7)), contentAlignment = Alignment.Center) {
                                                Image(painterResource(id = R.drawable.piece_br), contentDescription = null, modifier = Modifier.size(26.dp))
                                            }
                                            Box(Modifier.weight(1f).fillMaxSize().background(EliteColors.RosePrimary))
                                        }
                                        Row(Modifier.weight(1f)) {
                                            Box(Modifier.weight(1f).fillMaxSize().background(EliteColors.RosePrimary))
                                            Box(Modifier.weight(1f).fillMaxSize().background(Color(0xFFFFF6F7)), contentAlignment = Alignment.Center) {
                                                Image(painterResource(id = R.drawable.piece_wn), contentDescription = null, modifier = Modifier.size(26.dp))
                                            }
                                        }
                                    }

                                    // Centered customizable interactive Avatar (tap to open Avatar Studio)
                                    Box(
                                        modifier = Modifier
                                            .size(124.dp)
                                            .clickable { showAvatarStudio = true },
                                        contentAlignment = Alignment.BottomCenter
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .fillMaxSize()
                                                .clip(CircleShape)
                                                .background(Color.White.copy(alpha = 0.35f))
                                                .border(1.5.dp, Color.White.copy(alpha = 0.7f), CircleShape)
                                        )
                                        AvatarRenderer(
                                            config = state.avatarConfig,
                                            modifier = Modifier.size(120.dp)
                                        )
                                    }

                                    // 3 stacked beveled '+' badge slots
                                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                        for (slot in 0..2) {
                                            val pinnedId = state.equippedBadges.getOrNull(slot)
                                            Box(
                                                modifier = Modifier
                                                    .width(44.dp)
                                                    .height(28.dp)
                                                    .clip(RoundedCornerShape(8.dp))
                                                    .background(EliteColors.BlushSlotBg)
                                                    .border(1.dp, EliteColors.BlushSlotBorder, RoundedCornerShape(8.dp))
                                                    .clickable { mode = ProfileMode.ACHIEVEMENTS },
                                                contentAlignment = Alignment.Center
                                            ) {
                                                if (pinnedId != null) {
                                                    Image(
                                                        painter = painterResource(id = SpriteResources.achievement(pinnedId)),
                                                        contentDescription = null,
                                                        modifier = Modifier.size(20.dp)
                                                    )
                                                } else {
                                                    Icon(Icons.Default.Add, contentDescription = "Pin badge", tint = Color(0xFF8B6A70), modifier = Modifier.size(14.dp))
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        // Dark obsidian scrollable body matching PDF Pages 3–4
                        item {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 20.dp, vertical = 22.dp),
                                verticalArrangement = Arrangement.spacedBy(26.dp)
                            ) {
                                // Progress 7-day dot chart
                                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                    Text("Progress", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 19.sp, color = Color.White)
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                        Text("1", fontFamily = MonoFont, fontSize = 11.sp, color = EliteColors.TextMuted)
                                        Box(Modifier.weight(1f).height(1.dp).background(EliteColors.BorderSubtle))
                                    }
                                    Row(verticalAlignment = Alignment.Top, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                        Text("0", fontFamily = MonoFont, fontSize = 11.sp, color = EliteColors.TextMuted)
                                        Box(Modifier.weight(1f)) {
                                            Box(Modifier.fillMaxWidth().padding(top = 5.dp).height(2.dp).background(Color(0xFF48444E)))
                                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                                listOf("S", "M", "T", "W", "T", "F", "S").forEachIndexed { idx, d ->
                                                    val active = idx < minOf(7, state.streak)
                                                    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                                        Box(
                                                            Modifier
                                                                .size(11.dp)
                                                                .clip(CircleShape)
                                                                .background(if (active) EliteColors.RoseAccent else Color(0xFF948E96))
                                                        )
                                                        Text(d, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = EliteColors.TextSecondary)
                                                    }
                                                }
                                            }
                                        }
                                    }
                                    Text(
                                        text = if (recentPoints > 0) "$recentPoints points earned in the last 7 days." else "No points earned in the last 7 days.",
                                        fontSize = 12.sp,
                                        color = Color(0xFFC4BDC1),
                                        textAlign = TextAlign.End,
                                        modifier = Modifier.fillMaxWidth()
                                    )
                                }

                                // 2x2 Overview
                                Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                                    Text("Overview", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 19.sp, color = Color.White)
                                    Row(Modifier.fillMaxWidth()) {
                                        Row(Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                            Image(painterResource(id = R.drawable.icon_flame), contentDescription = null, modifier = Modifier.size(24.dp))
                                            Text("${state.streak} days", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color.White)
                                        }
                                        Row(Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                            Image(painterResource(id = R.drawable.ach_flame), contentDescription = null, modifier = Modifier.size(24.dp))
                                            Text("Record of $bestStreak days", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color.White)
                                        }
                                    }
                                    Row(Modifier.fillMaxWidth()) {
                                        Row(Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                            Image(painterResource(id = R.drawable.icon_trophy), contentDescription = null, modifier = Modifier.size(24.dp))
                                            Text("${state.balance} total score", fontFamily = MonoFont, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp, color = Color.White)
                                        }
                                        Row(Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                            Image(painterResource(id = SpriteResources.rankBadge(state.playerClass)), contentDescription = state.playerClass, modifier = Modifier.size(28.dp))
                                            Text(state.playerClass, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color(0xFFF5D8DC))
                                        }
                                    }
                                }

                                // Friends 3 dashed slots + Add a friend + Share button
                                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                        Text("Friends", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 19.sp, color = Color.White)
                                        Row(
                                            verticalAlignment = Alignment.CenterVertically,
                                            modifier = Modifier.clickable { mode = ProfileMode.FRIENDS }
                                        ) {
                                            Text("See all", fontSize = 12.sp, color = Color(0xFFC4BDC1))
                                            Icon(Icons.Default.ChevronRight, contentDescription = null, tint = Color(0xFFC4BDC1), modifier = Modifier.size(16.dp))
                                        }
                                    }
                                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                        for (i in 0..2) {
                                            val fr = state.friends.getOrNull(i)
                                            Box(
                                                modifier = Modifier
                                                    .weight(1f)
                                                    .aspectRatio(1f)
                                                    .clickable { mode = ProfileMode.FRIENDS },
                                                contentAlignment = Alignment.Center
                                            ) {
                                                if (fr != null) {
                                                    CardSurface(modifier = Modifier.fillMaxSize(), cornerRadius = 16.dp) {
                                                        Column(
                                                            modifier = Modifier.fillMaxSize().padding(8.dp),
                                                            horizontalAlignment = Alignment.CenterHorizontally,
                                                            verticalArrangement = Arrangement.Center
                                                        ) {
                                                            Image(painterResource(id = if (i % 2 == 0) R.drawable.chibi_thinking else R.drawable.chibi_calm), contentDescription = null, modifier = Modifier.size(44.dp))
                                                            Spacer(Modifier.height(4.dp))
                                                            Text(fr.username, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color.White, maxLines = 1)
                                                        }
                                                    }
                                                } else {
                                                    // Dashed empty friend slot matching PDF Pages 3–4
                                                    Canvas(Modifier.fillMaxSize()) {
                                                        drawRoundRect(
                                                            color = EliteColors.BorderDashed,
                                                            style = Stroke(
                                                                width = 3f,
                                                                pathEffect = PathEffect.dashPathEffect(floatArrayOf(12f, 10f), 0f)
                                                            ),
                                                            cornerRadius = androidx.compose.ui.geometry.CornerRadius(40f, 40f)
                                                        )
                                                    }
                                                    Icon(Icons.Default.Add, contentDescription = "Add friend", tint = EliteColors.TextMuted, modifier = Modifier.size(28.dp))
                                                }
                                            }
                                        }
                                    }
                                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                        BeveledButton(
                                            onClick = { mode = ProfileMode.FRIENDS },
                                            tone = ButtonTone.DARK,
                                            modifier = Modifier.weight(1f)
                                        ) {
                                            Text("Add a friend", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color.White)
                                        }
                                        BeveledButton(onClick = { showShareQR = true }, tone = ButtonTone.DARK) {
                                            Icon(Icons.Default.Share, contentDescription = "Share QR", tint = Color.White, modifier = Modifier.size(20.dp))
                                        }
                                    }
                                }

                                // Achievements showcase matching PDF Page 4
                                Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                        Text("Achievements", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 19.sp, color = Color.White)
                                        Row(
                                            verticalAlignment = Alignment.CenterVertically,
                                            modifier = Modifier.clickable { mode = ProfileMode.ACHIEVEMENTS }
                                        ) {
                                            Text("See all", fontSize = 12.sp, color = Color(0xFFC4BDC1))
                                            Icon(Icons.Default.ChevronRight, contentDescription = null, tint = Color(0xFFC4BDC1), modifier = Modifier.size(16.dp))
                                        }
                                    }
                                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                        achievements.forEach { ach ->
                                            Column(
                                                modifier = Modifier
                                                    .weight(1f)
                                                    .clickable { mode = ProfileMode.ACHIEVEMENTS },
                                                horizontalAlignment = Alignment.CenterHorizontally,
                                                verticalArrangement = Arrangement.spacedBy(6.dp)
                                            ) {
                                                Box(modifier = Modifier.size(86.dp), contentAlignment = Alignment.Center) {
                                                    Image(painterResource(id = SpriteResources.achievement(ach.id)), contentDescription = ach.title, modifier = Modifier.fillMaxSize())
                                                    Text(
                                                        text = "${ach.count}",
                                                        fontFamily = DisplayFont,
                                                        fontWeight = FontWeight.Black,
                                                        fontSize = 28.sp,
                                                        color = Color.White,
                                                        modifier = Modifier.padding(top = 12.dp)
                                                    )
                                                }
                                                Text(ach.title, fontWeight = FontWeight.ExtraBold, fontSize = 12.sp, color = Color.White, textAlign = TextAlign.Center, lineHeight = 15.sp)
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // ==================== FRIENDS SCREEN (PDF Page 5) ====================
                ProfileMode.FRIENDS -> {
                    val filtered = EliteCatalog.clubDirectory.filter {
                        it.username.contains(searchQuery.trim(), ignoreCase = true) && it.username != state.username
                    }
                    Column(Modifier.fillMaxSize()) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Icon(Icons.Default.Close, contentDescription = "Back", tint = Color.White, modifier = Modifier.size(26.dp).clickable { mode = ProfileMode.MAIN })
                            Text("Friends", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 19.sp, color = Color.White)
                            Icon(Icons.Default.QrCode, contentDescription = "QR", tint = Color.White, modifier = Modifier.size(24.dp).clickable { showShareQR = true })
                        }

                        LazyColumn(
                            modifier = Modifier.fillMaxSize(),
                            contentPadding = PaddingValues(16.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            item { Text("Find your friends", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 16.sp, color = Color.White) }
                            item {
                                CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 16.dp) {
                                    Column {
                                        Row(
                                            modifier = Modifier.fillMaxWidth().clickable { searchOpen = !searchOpen }.padding(14.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                                        ) {
                                            Icon(Icons.Default.Search, contentDescription = null, tint = EliteColors.TextSecondary)
                                            Column(Modifier.weight(1f)) {
                                                Text("Search on EliteChess", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color.White)
                                                Text("Search for a player", fontSize = 12.sp, color = EliteColors.TextSecondary)
                                            }
                                            Icon(Icons.Default.ChevronRight, contentDescription = null, tint = EliteColors.TextSecondary)
                                        }
                                        if (searchOpen) {
                                            Column(Modifier.padding(horizontal = 14.dp, vertical = 10.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                                OutlinedTextField(
                                                    value = searchQuery,
                                                    onValueChange = { searchQuery = it },
                                                    placeholder = { Text("Search username...", color = EliteColors.TextMuted) },
                                                    singleLine = true,
                                                    modifier = Modifier.fillMaxWidth(),
                                                    shape = RoundedCornerShape(12.dp),
                                                    colors = OutlinedTextFieldDefaults.colors(
                                                        focusedContainerColor = EliteColors.BgCanvas,
                                                        unfocusedContainerColor = EliteColors.BgCanvas,
                                                        focusedBorderColor = EliteColors.RoseBorderActive,
                                                        unfocusedBorderColor = EliteColors.BorderStrong,
                                                        focusedTextColor = Color.White,
                                                        unfocusedTextColor = Color.White
                                                    )
                                                )
                                                filtered.forEach { p ->
                                                    val added = state.friends.any { it.username == p.username }
                                                    Row(
                                                        modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(10.dp)).background(EliteColors.BgCanvas).padding(horizontal = 12.dp, vertical = 8.dp),
                                                        verticalAlignment = Alignment.CenterVertically
                                                    ) {
                                                        Column(Modifier.weight(1f)) {
                                                            Text("@${p.username}", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = Color.White)
                                                            Text("${p.playerClass} · ${p.streak}d streak", fontSize = 10.sp, color = EliteColors.TextMuted)
                                                        }
                                                        Text(
                                                            text = if (added) "Added" else "Add",
                                                            fontSize = 11.sp,
                                                            fontWeight = FontWeight.ExtraBold,
                                                            color = if (added) EliteColors.Success else EliteColors.RoseAccent,
                                                            modifier = Modifier.clickable {
                                                                if (added) onRemoveFriend(p.username) else onAddFriend(p)
                                                            }.padding(6.dp)
                                                        )
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                            item {
                                CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 16.dp) {
                                    Column {
                                        Row(
                                            modifier = Modifier.fillMaxWidth().clickable { contactOpen = !contactOpen }.padding(14.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                                        ) {
                                            Icon(Icons.Default.People, contentDescription = null, tint = EliteColors.TextSecondary)
                                            Column(Modifier.weight(1f)) {
                                                Text("Find my contacts", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color.White)
                                                Text("Find friends by email", fontSize = 12.sp, color = EliteColors.TextSecondary)
                                            }
                                            Icon(Icons.Default.ChevronRight, contentDescription = null, tint = EliteColors.TextSecondary)
                                        }
                                        if (contactOpen) {
                                            Row(Modifier.padding(14.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                                                OutlinedTextField(
                                                    value = contactEmail,
                                                    onValueChange = { contactEmail = it },
                                                    placeholder = { Text("friend@email.com", color = EliteColors.TextMuted) },
                                                    singleLine = true,
                                                    modifier = Modifier.weight(1f),
                                                    shape = RoundedCornerShape(12.dp),
                                                    colors = OutlinedTextFieldDefaults.colors(
                                                        focusedContainerColor = EliteColors.BgCanvas,
                                                        unfocusedContainerColor = EliteColors.BgCanvas,
                                                        focusedTextColor = Color.White,
                                                        unfocusedTextColor = Color.White
                                                    )
                                                )
                                                BeveledButton(onClick = {
                                                    if (contactEmail.contains("@")) {
                                                        contactEmail = ""
                                                        contactOpen = false
                                                        onNotify("Invitation link ready for contact")
                                                    } else {
                                                        onNotify("Enter a valid email")
                                                    }
                                                }) {
                                                    Text("Invite", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                            item {
                                CardSurface(
                                    modifier = Modifier.fillMaxWidth().clickable { showShareQR = true },
                                    cornerRadius = 16.dp
                                ) {
                                    Row(Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                        Icon(Icons.Default.Share, contentDescription = null, tint = EliteColors.TextSecondary)
                                        Column(Modifier.weight(1f)) {
                                            Text("Share my profile", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color.White)
                                            Text("Send your invitation link", fontSize = 12.sp, color = EliteColors.TextSecondary)
                                        }
                                        Icon(Icons.Default.ChevronRight, contentDescription = null, tint = EliteColors.TextSecondary)
                                    }
                                }
                            }
                            item {
                                CardSurface(
                                    modifier = Modifier.fillMaxWidth().clickable {
                                        showShareQR = true
                                        onNotify("Show your QR code to add friends instantly")
                                    },
                                    cornerRadius = 16.dp
                                ) {
                                    Row(Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                        Icon(Icons.Default.QrCodeScanner, contentDescription = null, tint = EliteColors.TextSecondary)
                                        Column(Modifier.weight(1f)) {
                                            Text("Scan a QR code", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color.White)
                                            Text("Point camera at a friend's EliteChess QR code.", fontSize = 12.sp, color = EliteColors.TextSecondary)
                                        }
                                        Icon(Icons.Default.ChevronRight, contentDescription = null, tint = EliteColors.TextSecondary)
                                    }
                                }
                            }
                            item {
                                Spacer(Modifier.height(6.dp))
                                Text("My friends", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 16.sp, color = Color.White)
                            }
                            if (state.friends.isEmpty()) {
                                item {
                                    CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 16.dp) {
                                        Text(
                                            text = "Your friends list is empty.",
                                            fontSize = 13.sp,
                                            color = EliteColors.TextSecondary,
                                            textAlign = TextAlign.Center,
                                            modifier = Modifier.fillMaxWidth().padding(24.dp)
                                        )
                                    }
                                }
                            } else {
                                items(state.friends) { fr ->
                                    CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 16.dp) {
                                        Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                            Image(painterResource(id = R.drawable.chibi_calm), contentDescription = null, modifier = Modifier.size(38.dp))
                                            Column(Modifier.weight(1f)) {
                                                Text("@${fr.username}", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color.White)
                                                Text("${fr.playerClass} · ${fr.streak}d streak · ${fr.score} pts", fontFamily = MonoFont, fontSize = 11.sp, color = EliteColors.TextSecondary)
                                            }
                                            TextButton(onClick = { onRemoveFriend(fr.username) }) {
                                                Text("Remove", color = EliteColors.Danger, fontSize = 12.sp)
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // ==================== ACHIEVEMENTS ====================
                ProfileMode.ACHIEVEMENTS -> {
                    Column(Modifier.fillMaxSize()) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Icon(Icons.Default.ChevronLeft, contentDescription = "Back", tint = Color.White, modifier = Modifier.size(26.dp).clickable { mode = ProfileMode.MAIN })
                            Text("Achievements", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 19.sp, color = Color.White)
                            Spacer(Modifier.size(26.dp))
                        }
                        LazyColumn(contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            items(achievements) { ach ->
                                val pinned = ach.id in state.equippedBadges
                                CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 16.dp) {
                                    Row(Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                        Box(Modifier.size(58.dp), contentAlignment = Alignment.Center) {
                                            Image(painterResource(id = SpriteResources.achievement(ach.id)), contentDescription = ach.title, modifier = Modifier.fillMaxSize())
                                            Text("${ach.count}", fontWeight = FontWeight.Black, fontSize = 18.sp, color = Color.White, modifier = Modifier.padding(top = 8.dp))
                                        }
                                        Column(Modifier.weight(1f)) {
                                            Text(ach.title, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = Color.White)
                                            Text(ach.subtitle, fontSize = 11.sp, color = EliteColors.TextSecondary)
                                        }
                                        BeveledButton(
                                            onClick = {
                                                onToggleEquipBadge(ach.id)
                                                onNotify(if (pinned) "Badge unpinned" else "Badge pinned to profile!")
                                            },
                                            tone = if (pinned) ButtonTone.GREEN else ButtonTone.DARK
                                        ) {
                                            Text(if (pinned) "Shown" else "Pin", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // ==================== SETTINGS ====================
                ProfileMode.SETTINGS -> {
                    Column(Modifier.fillMaxSize()) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Icon(Icons.Default.ChevronLeft, contentDescription = "Back", tint = Color.White, modifier = Modifier.size(26.dp).clickable { confirmDelete = false; mode = ProfileMode.MAIN })
                            Text("Settings", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 19.sp, color = Color.White)
                            Spacer(Modifier.size(26.dp))
                        }

                        LazyColumn(contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            item {
                                CardSurface(
                                    modifier = Modifier.fillMaxWidth().clickable {
                                        onSelectPieceSet(if (state.pieceSet == PieceSetId.ELITE_NATIVE) PieceSetId.CLASSIC_VECTOR else PieceSetId.ELITE_NATIVE)
                                    },
                                    cornerRadius = 16.dp
                                ) {
                                    Row(Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                            Image(painterResource(id = R.drawable.piece_wn), contentDescription = null, modifier = Modifier.size(24.dp))
                                            Text("Chess Piece Style", fontWeight = FontWeight.Bold, fontSize = 14.sp, color = Color.White)
                                        }
                                        Text(if (state.pieceSet == PieceSetId.ELITE_NATIVE) "Elite Native" else "Classic Vector", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = EliteColors.RoseAccent)
                                    }
                                }
                            }
                            item {
                                CardSurface(
                                    modifier = Modifier.fillMaxWidth().clickable { onToggleSound() },
                                    cornerRadius = 16.dp
                                ) {
                                    Row(Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                            Icon(if (state.soundEnabled) Icons.Default.VolumeUp else Icons.Default.VolumeOff, contentDescription = null, tint = EliteColors.RoseAccent)
                                            Text("Board Sound Effects", fontWeight = FontWeight.Bold, fontSize = 14.sp, color = Color.White)
                                        }
                                        Text(if (state.soundEnabled) "On" else "Off", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = EliteColors.TextSecondary)
                                    }
                                }
                            }
                            item {
                                CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 16.dp) {
                                    Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                            Icon(Icons.Default.Shield, contentDescription = null, tint = EliteColors.RoseAccent, modifier = Modifier.size(18.dp))
                                            Text("Fair Play Charter", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp, color = Color.White)
                                        }
                                        Text("Ad-free competitive environment. External engines and rating manipulation are prohibited.", fontSize = 12.sp, color = EliteColors.TextSecondary)
                                    }
                                }
                            }
                            item {
                                CardSurface(modifier = Modifier.fillMaxWidth(), cornerRadius = 16.dp) {
                                    Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                            Text("EliteChess Theme Tokens", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp, color = Color.White)
                                            Row(
                                                verticalAlignment = Alignment.CenterVertically,
                                                modifier = Modifier.clickable {
                                                    clipboard.setText(AnnotatedString(EliteCatalog.TOKENS_SNIPPET))
                                                    onNotify("Copied tokens")
                                                }
                                            ) {
                                                Icon(Icons.Default.ContentCopy, contentDescription = null, tint = EliteColors.RoseAccent, modifier = Modifier.size(14.dp))
                                                Text(" Copy", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = EliteColors.RoseAccent)
                                            }
                                        }
                                        Text(EliteCatalog.TOKENS_SNIPPET, fontFamily = MonoFont, fontSize = 11.sp, color = EliteColors.TextSecondary)
                                    }
                                }
                            }
                            item {
                                if (!confirmDelete) {
                                    BeveledButton(onClick = { confirmDelete = true }, tone = ButtonTone.DARK, modifier = Modifier.fillMaxWidth()) {
                                        Icon(Icons.Default.Delete, contentDescription = null, tint = EliteColors.Danger, modifier = Modifier.size(16.dp))
                                        Text(" Delete Local Account Data", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = EliteColors.Danger)
                                    }
                                } else {
                                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                        BeveledButton(onClick = { confirmDelete = false }, tone = ButtonTone.DARK, modifier = Modifier.weight(1f)) {
                                            Text("Cancel", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                        }
                                        BeveledButton(onClick = { onResetAccount(); onClose() }, tone = ButtonTone.RED, modifier = Modifier.weight(1f)) {
                                            Text("Confirm Delete", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // ==================== SHARE QR SHEET (PDF Page 6) ====================
            if (showShareQR) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(Color.Black.copy(alpha = 0.72f))
                ) {
                    Column(Modifier.fillMaxSize(), verticalArrangement = Arrangement.SpaceBetween) {
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .fillMaxWidth()
                                .padding(24.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            // Pastel rose-cream checkerboard card drawn via Canvas
                            Box(
                                modifier = Modifier
                                    .width(300.dp)
                                    .clip(RoundedCornerShape(28.dp))
                                    .background(Color(0xFFFDE8EC))
                            ) {
                                Canvas(modifier = Modifier.matchParentSize()) {
                                    val tile = 28.dp.toPx()
                                    val cols = (size.width / tile).toInt() + 1
                                    val rows = (size.height / tile).toInt() + 1
                                    for (r in 0..rows) {
                                        for (c in 0..cols) {
                                            if ((r + c) % 2 == 0) {
                                                drawRect(
                                                    color = Color(0xFFF6CDD5),
                                                    topLeft = Offset(c * tile, r * tile),
                                                    size = Size(tile, tile)
                                                )
                                            }
                                        }
                                    }
                                }
                                Column(
                                    modifier = Modifier.padding(24.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    Text(
                                        text = "Add me as a friend on EliteChess!",
                                        fontFamily = DisplayFont,
                                        fontWeight = FontWeight.ExtraBold,
                                        fontSize = 19.sp,
                                        color = Color(0xFF2D1216),
                                        textAlign = TextAlign.Center
                                    )
                                    Text("@${state.username}", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp, color = EliteColors.BlushMuted)
                                    QRCodeCardMatrix(seed = state.username)
                                    Row(
                                        modifier = Modifier.fillMaxWidth().padding(top = 6.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .size(28.dp)
                                                .clip(RoundedCornerShape(8.dp))
                                                .background(EliteColors.RosePrimary),
                                            contentAlignment = Alignment.BottomCenter
                                        ) {
                                            Image(painterResource(id = R.drawable.chibi_calm), contentDescription = null, modifier = Modifier.size(24.dp))
                                        }
                                        Text("EliteChess", fontWeight = FontWeight.ExtraBold, fontSize = 12.sp, color = Color(0xFF2D1216))
                                    }
                                }
                            }
                        }

                        // Dark bottom Share action sheet
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp))
                                .background(EliteColors.BgNav)
                                .border(1.dp, EliteColors.BorderSubtle, RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp))
                                .padding(horizontal = 20.dp, vertical = 18.dp),
                            verticalArrangement = Arrangement.spacedBy(14.dp)
                        ) {
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text("Share my profile", fontFamily = DisplayFont, fontWeight = FontWeight.ExtraBold, fontSize = 17.sp, color = Color.White)
                                Icon(Icons.Default.Close, contentDescription = "Close share", tint = Color.White, modifier = Modifier.clickable { showShareQR = false })
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                val actions = listOf(
                                    Triple("Messages", Color(0xFF2563EB), Icons.Default.Share),
                                    Triple("Social", Color(0xFFEC4899), Icons.Default.QrCode),
                                    Triple("Save", EliteColors.BgElevated, Icons.Default.Download),
                                    Triple("More", EliteColors.BgElevated, Icons.Default.MoreHoriz)
                                )
                                actions.forEach { (label, bg, icon) ->
                                    Column(
                                        modifier = Modifier
                                            .weight(1f)
                                            .clip(RoundedCornerShape(16.dp))
                                            .background(EliteColors.BgSurface)
                                            .border(1.dp, EliteColors.BorderSubtle, RoundedCornerShape(16.dp))
                                            .clickable {
                                                if (label == "Save") {
                                                    clipboard.setText(AnnotatedString(shareUrl))
                                                    onNotify("Invite link copied to clipboard")
                                                } else {
                                                    launchNativeShare()
                                                }
                                            }
                                            .padding(vertical = 12.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        verticalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .size(40.dp)
                                                .clip(RoundedCornerShape(12.dp))
                                                .background(if (label == "Social") Color.Transparent else bg)
                                                .then(
                                                    if (label == "Social") {
                                                        Modifier.background(Brush.linearGradient(listOf(Color(0xFFF59E0B), Color(0xFFEC4899), Color(0xFF8B5CF6))))
                                                    } else Modifier
                                                ),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Icon(icon, contentDescription = label, tint = Color.White, modifier = Modifier.size(20.dp))
                                        }
                                        Text(label, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFE6E0E2))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // Edit Username Dialog
    if (showEditName) {
        AlertDialog(
            onDismissRequest = { showEditName = false },
            containerColor = EliteColors.BgSurface,
            title = { Text("Edit Username", color = Color.White, fontWeight = FontWeight.ExtraBold) },
            text = {
                OutlinedTextField(
                    value = draftName,
                    onValueChange = { if (it.length <= 20) draftName = it },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = EliteColors.BgCanvas,
                        unfocusedContainerColor = EliteColors.BgCanvas,
                        focusedBorderColor = EliteColors.RoseBorderActive,
                        unfocusedBorderColor = EliteColors.BorderStrong,
                        focusedTextColor = Color.White,
                        unfocusedTextColor = Color.White
                    )
                )
            },
            confirmButton = {
                TextButton(onClick = {
                    onUpdateUsername(draftName)
                    showEditName = false
                }) {
                    Text("Save", color = EliteColors.RoseAccent, fontWeight = FontWeight.ExtraBold)
                }
            },
            dismissButton = {
                TextButton(onClick = { showEditName = false }) {
                    Text("Cancel", color = EliteColors.TextSecondary)
                }
            }
        )
    }

    // Interactive 9-tab Avatar Studio Customizer (PDF Pages 2–18)
    if (showAvatarStudio) {
        AvatarStudioModal(
            initialConfig = state.avatarConfig,
            initialUsername = state.username,
            onDismiss = { showAvatarStudio = false },
            onSave = { cfg, name ->
                onUpdateAvatarAndUsername(cfg, name)
                showAvatarStudio = false
            }
        )
    }
}
