package com.coaxn.hospitallogin.ui.superadmin

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.HospitalDetailResponse
import com.coaxn.hospitallogin.network.HospitalLifecycleEventDto
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.UiState

@Composable
fun HospitalDetailScreen(hospitalId: String, viewModel: HospitalDetailViewModel = viewModel()) {
    val state by viewModel.state.collectAsState()
    val actionError by viewModel.actionError.collectAsState()

    LaunchedEffect(hospitalId) { viewModel.load(hospitalId) }

    when (val s = state) {
        is UiState.Loading -> FullScreenLoading()
        is UiState.Error -> FullScreenError(s.message, onRetry = { viewModel.load(hospitalId) })
        is UiState.Success -> HospitalDetailContent(s.data, actionError, viewModel, hospitalId)
    }
}

@Composable
private fun HospitalDetailContent(
    data: HospitalDetailResponse,
    actionError: String?,
    viewModel: HospitalDetailViewModel,
    hospitalId: String,
) {
    var reason by remember { mutableStateOf("") }
    var paymentNotes by remember { mutableStateOf("") }
    val hospital = data.hospital

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item { Text(hospital.name, style = MaterialTheme.typography.titleLarge) }
        item {
            Text(
                "${hospital.status} · ${hospital.subscriptionStatus}",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        item { Text("Doctors: ${hospital.count?.doctors ?: 0} · Appointments: ${hospital.count?.appointments ?: 0}") }

        if (actionError != null) {
            item { Text(actionError, color = MaterialTheme.colorScheme.error) }
        }

        item { HorizontalDivider() }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Change Status", style = MaterialTheme.typography.titleMedium)
                OutlinedTextField(reason, { reason = it }, label = { Text("Reason") }, modifier = Modifier.fillMaxWidth())
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(onClick = { viewModel.setStatus(hospitalId, "ACTIVE", reason) }) { Text("Activate") }
                    OutlinedButton(onClick = { viewModel.setStatus(hospitalId, "SUSPENDED", reason) }) { Text("Suspend") }
                    OutlinedButton(onClick = { viewModel.setStatus(hospitalId, "DEACTIVATED", reason) }) { Text("Deactivate") }
                }
            }
        }

        item { HorizontalDivider() }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Record Payment", style = MaterialTheme.typography.titleMedium)
                OutlinedTextField(paymentNotes, { paymentNotes = it }, label = { Text("Notes") }, modifier = Modifier.fillMaxWidth())
                Button(onClick = { viewModel.recordPayment(hospitalId, paymentNotes) }, modifier = Modifier.fillMaxWidth()) {
                    Text("Record Payment")
                }
            }
        }

        item { HorizontalDivider() }

        item { Text("History", style = MaterialTheme.typography.titleMedium) }

        items(data.events) { event -> EventRow(event) }
    }
}

@Composable
private fun EventRow(event: HospitalLifecycleEventDto) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(12.dp)) {
            Text(event.type, style = MaterialTheme.typography.titleSmall)
            event.reason?.let { Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
            Text(
                event.changedAt ?: event.createdAt ?: "",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}
