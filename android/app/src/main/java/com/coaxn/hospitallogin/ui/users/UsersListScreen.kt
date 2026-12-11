package com.coaxn.hospitallogin.ui.users

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.UserRecordDto
import com.coaxn.hospitallogin.ui.common.EmptyState
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.RefreshOnResume
import com.coaxn.hospitallogin.ui.common.StatusChip
import com.coaxn.hospitallogin.ui.common.UiState

@Composable
fun UsersListScreen(
    onOpenUser: (String) -> Unit,
    onAddUser: () -> Unit,
    viewModel: UsersListViewModel = viewModel(),
) {
    val state by viewModel.state.collectAsState()
    RefreshOnResume(viewModel::reloadOnResume)

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(onClick = onAddUser) { Icon(Icons.Filled.Add, contentDescription = "Add staff") }
        },
    ) { padding ->
        Box(Modifier.padding(padding)) {
            when (val s = state) {
                is UiState.Loading -> FullScreenLoading()
                is UiState.Error -> FullScreenError(s.message, onRetry = viewModel::load)
                is UiState.Success -> {
                    if (s.data.isEmpty()) {
                        EmptyState("No staff users yet.")
                    } else {
                        LazyColumn(
                            modifier = Modifier.fillMaxSize().padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            items(s.data) { user -> UserRow(user, onClick = { onOpenUser(user.id) }) }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun UserRow(user: UserRecordDto, onClick: () -> Unit) {
    val isAdmin = user.role == "HOSPITAL_ADMIN"
    val tint = if (isAdmin) Color(0xFF7C3AED) else Color(0xFF2563EB)
    val tintBg = if (isAdmin) Color(0xFFEDE9FE) else Color(0xFFDBEAFE)

    Card(
        modifier = Modifier.fillMaxWidth(),
        onClick = onClick,
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Row(
            Modifier.padding(14.dp).fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier.size(46.dp).clip(CircleShape).background(tintBg),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    if (isAdmin) Icons.Filled.AdminPanelSettings else Icons.Filled.Person,
                    contentDescription = null,
                    tint = tint,
                    modifier = Modifier.size(22.dp),
                )
            }
            Column(Modifier.weight(1f)) {
                Text(user.name, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                Text(
                    "${user.email} · ${user.role.replace("_", " ")}",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                )
            }
            if (user.status != "ACTIVE") StatusChip(user.status)
            Icon(
                Icons.Filled.ChevronRight,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(20.dp),
            )
        }
    }
}
