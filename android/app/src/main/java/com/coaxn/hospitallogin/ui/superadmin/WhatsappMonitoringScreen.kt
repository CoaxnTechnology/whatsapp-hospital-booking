package com.coaxn.hospitallogin.ui.superadmin

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.WhatsappConnectionDto
import com.coaxn.hospitallogin.ui.common.EmptyState
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.UiState

@Composable
fun WhatsappMonitoringScreen(viewModel: WhatsappMonitoringViewModel = viewModel()) {
    val state by viewModel.state.collectAsState()

    Box(Modifier.fillMaxSize()) {
        when (val s = state) {
            is UiState.Loading -> FullScreenLoading()
            is UiState.Error -> FullScreenError(s.message, onRetry = viewModel::load)
            is UiState.Success -> {
                if (s.data.isEmpty()) {
                    EmptyState("No WhatsApp connections yet.")
                } else {
                    LazyColumn(
                        modifier = Modifier.fillMaxSize().padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        items(s.data) { connection -> ConnectionRow(connection) }
                    }
                }
            }
        }
    }
}

@Composable
private fun ConnectionRow(connection: WhatsappConnectionDto) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp)) {
            Text(connection.name, style = MaterialTheme.typography.titleMedium)
            Text(
                "${connection.whatsappAccount?.status ?: "NOT_CONNECTED"} · ${connection.whatsappAccount?.phoneNumber ?: "No number"}",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Text(
                "${connection.messageCount} messages",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}
