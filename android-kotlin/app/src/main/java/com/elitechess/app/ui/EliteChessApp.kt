package com.elitechess.app.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.MonetizationOn
import androidx.compose.material3.Icon
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.elitechess.app.data.NavTab
import com.elitechess.app.ui.components.AvatarRenderer
import com.elitechess.app.ui.components.SpriteResources
import com.elitechess.app.ui.screens.ChatScreen
import com.elitechess.app.ui.screens.CoursesScreen
import com.elitechess.app.ui.screens.EmpireModal
import com.elitechess.app.ui.screens.HomeScreen
import com.elitechess.app.ui.screens.PlayArenaScreen
import com.elitechess.app.ui.screens.ProfileModal
import com.elitechess.app.ui.screens.RoyalStoreModal
import com.elitechess.app.ui.screens.SplashScreen
import com.elitechess.app.ui.screens.TournamentScreen
import com.elitechess.app.ui.screens.TrainScreen
import com.elitechess.app.ui.theme.DisplayFont
import com.elitechess.app.ui.theme.EliteColors
import com.elitechess.app.ui.theme.MonoFont
import com.elitechess.app.viewmodel.MainViewModel

@Composable
fun EliteChessApp(vm: MainViewModel = viewModel()) {
    val state by vm.appState.collectAsState()
    val activeTab by vm.activeTab.collectAsState()
    val showSplash by vm.showSplash.collectAsState()
    val playingBot by vm.playingBot.collectAsState()
    val openOverlay by vm.openOverlay.collectAsState()
    val toast by vm.toast.collectAsState()

    val theme = vm.activeTheme()

    Box(modifier = Modifier.fillMaxSize().background(EliteColors.BgCanvas)) {
        Scaffold(
            containerColor = EliteColors.BgCanvas,
            topBar = {
                if (activeTab == NavTab.HOME && playingBot == null) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(EliteColors.BgCanvas)
                            .statusBarsPadding()
                            .height(58.dp)
                            .padding(horizontal = 16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = buildAnnotatedString {
                                append("Elite")
                                withStyle(SpanStyle(color = Color(0xFFD44452))) { append("Chess") }
                            },
                            fontFamily = DisplayFont,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 20.sp,
                            color = Color.White,
                            modifier = Modifier.clickable { vm.selectTab(NavTab.HOME) }
                        )

                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                            Row(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(EliteColors.BgSurface)
                                    .border(1.dp, EliteColors.BorderSubtle, RoundedCornerShape(12.dp))
                                    .clickable { vm.openOverlay("store") }
                                    .padding(horizontal = 10.dp, vertical = 7.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(5.dp)
                            ) {
                                Icon(Icons.Default.MonetizationOn, contentDescription = null, tint = Color(0xFFE85867), modifier = Modifier.size(15.dp))
                                Text("${state.balance}", fontFamily = MonoFont, fontWeight = FontWeight.Bold, fontSize = 12.sp, color = Color.White)
                            }
                            Box(
                                modifier = Modifier
                                    .size(36.dp)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(Color(state.avatarConfig.bgHex))
                                    .border(1.dp, Color.White.copy(alpha = 0.28f), RoundedCornerShape(12.dp))
                                    .clickable { vm.openOverlay("profile") },
                                contentAlignment = Alignment.BottomCenter
                            ) {
                                AvatarRenderer(
                                    config = state.avatarConfig,
                                    modifier = Modifier.size(36.dp)
                                )
                            }
                        }
                    }
                } else {
                    Spacer(Modifier.statusBarsPadding())
                }
            },
            bottomBar = {
                if (playingBot == null) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp))
                            .background(EliteColors.BgNav)
                            .border(1.dp, EliteColors.BorderSubtle, RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp))
                            .navigationBarsPadding()
                            .padding(horizontal = 8.dp, vertical = 8.dp),
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        NavTab.entries.forEach { tab ->
                            val active = activeTab == tab
                            val iconScale by animateFloatAsState(
                                targetValue = if (active) 1.09f else 1f,
                                animationSpec = tween(durationMillis = 150),
                                label = "nav_icon_scale"
                            )
                            Column(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(14.dp))
                                    .then(
                                        if (active) {
                                            Modifier
                                                .background(EliteColors.RoseSoftBg)
                                                .border(1.5.dp, EliteColors.RoseBorderActive, RoundedCornerShape(14.dp))
                                        } else Modifier
                                    )
                                    .clickable { vm.selectTab(tab) }
                                    .padding(vertical = 8.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Image(
                                    painter = painterResource(id = SpriteResources.navIcon(tab)),
                                    contentDescription = tab.label,
                                    modifier = Modifier
                                        .size(28.dp)
                                        .scale(iconScale)
                                        .alpha(if (active) 1f else 0.92f)
                                )
                                Text(
                                    text = tab.label,
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (active) Color(0xFFFF8592) else Color(0xFFCFC7CD),
                                    maxLines = 1
                                )
                            }
                        }
                    }
                }
            }
        ) { innerPadding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                AnimatedContent(
                    targetState = activeTab,
                    transitionSpec = { fadeIn(tween(140)) togetherWith fadeOut(tween(110)) },
                    label = "tab_switch"
                ) { tab ->
                    when (tab) {
                        NavTab.HOME -> HomeScreen(
                            state = state,
                            theme = theme,
                            onPlayQuick = { vm.startBotGame() },
                            onNavigate = { vm.selectTab(it) },
                            onOpenStore = { vm.openOverlay("store") },
                            onOpenEmpire = { vm.openOverlay("empire") },
                            onOpenProfile = { vm.openOverlay("profile") }
                        )
                        NavTab.COURSES -> CoursesScreen(
                            state = state,
                            theme = theme,
                            onCompleteNode = { id, reward -> vm.completeCourseNode(id, reward) },
                            onResetPath = { vm.resetCoursePath() }
                        )
                        NavTab.TRAIN -> TrainScreen(
                            state = state,
                            theme = theme,
                            onSolvePuzzle = { id, reward -> vm.solvePuzzle(id, reward) },
                            onChallengeBot = { bot -> vm.startBotGame(bot) }
                        )
                        NavTab.CHAT -> ChatScreen(
                            state = state,
                            onSendMessage = { room, text -> vm.sendChatMessage(room, text) },
                            onBlockUser = { vm.blockUser(it) },
                            onAcceptChallenge = { bot -> vm.startBotGame(bot) },
                            onNotify = { vm.notify(it) }
                        )
                        NavTab.TOURNAMENT -> TournamentScreen(
                            state = state,
                            onToggleRegister = { vm.toggleTournamentRegistration() }
                        )
                    }
                }
            }
        }

        // Fullscreen interactive Bot Match Arena
        playingBot?.let { bot ->
            PlayArenaScreen(
                bot = bot,
                theme = theme,
                pieceSet = state.pieceSet,
                soundEnabled = state.soundEnabled,
                onExit = { vm.exitBotGame() },
                onFinishGame = { res, reward, opp, moves -> vm.finishMatch(res, reward, opp, moves) }
            )
        }

        // Overlays: Royal Store, Empire, Profile (Friends/Settings/Achievements/QR Share)
        when (openOverlay) {
            "store" -> RoyalStoreModal(
                state = state,
                onSelectTheme = { vm.selectOrBuyTheme(it) },
                onSelectPieceSet = { vm.setPieceSet(it) },
                onClose = { vm.openOverlay(null) }
            )
            "empire" -> EmpireModal(
                state = state,
                onUpgradeTile = { vm.upgradeEmpireTile(it) },
                onClose = { vm.openOverlay(null) }
            )
            "profile" -> ProfileModal(
                state = state,
                onClose = { vm.openOverlay(null) },
                onUpdateUsername = { vm.updateUsername(it) },
                onUpdateAvatarAndUsername = { cfg, name -> vm.updateAvatarAndUsername(cfg, name) },
                onAddFriend = { vm.addFriend(it) },
                onRemoveFriend = { vm.removeFriend(it) },
                onToggleEquipBadge = { vm.toggleEquipBadge(it) },
                onSelectPieceSet = { vm.setPieceSet(it) },
                onToggleSound = { vm.toggleSound() },
                onResetAccount = { vm.resetAccount() },
                onNotify = { vm.notify(it) }
            )
        }

        // Initial Loading Splash Screen (PDF Page 1)
        AnimatedVisibility(visible = showSplash, exit = fadeOut()) {
            SplashScreen(onComplete = { vm.dismissSplash() })
        }

        // Quiet Top Toast
        AnimatedVisibility(
            visible = toast != null,
            enter = fadeIn(),
            exit = fadeOut(),
            modifier = Modifier
                .align(Alignment.TopCenter)
                .statusBarsPadding()
                .padding(top = 62.dp)
        ) {
            toast?.let { msg ->
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(14.dp))
                        .background(EliteColors.BgElevated)
                        .border(1.dp, EliteColors.RoseBorderActive, RoundedCornerShape(14.dp))
                        .padding(horizontal = 16.dp, vertical = 10.dp)
                ) {
                    Text(msg, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White)
                }
            }
        }
    }
}
