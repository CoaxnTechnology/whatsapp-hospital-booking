package com.coaxn.hospitallogin.ui.superadmin

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.HospitalDetailResponse
import com.coaxn.hospitallogin.network.HospitalLifecycleEventDto
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.StatusChip
import com.coaxn.hospitallogin.ui.common.UiState
import com.coaxn.hospitallogin.ui.common.Validators
import com.coaxn.hospitallogin.ui.settings.SectionCard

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
    var reasonError by remember { mutableStateOf<String?>(null) }
    var paymentNotes by remember { mutableStateOf("") }
    var paymentNotesError by remember { mutableStateOf<String?>(null) }
    val hospital = data.hospital

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item {
            Column {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(hospital.name, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                    StatusChip(hospital.status)
                }
                Text(
                    "${hospital.subscriptionStatus} · ${hospital.count?.doctors ?: 0} doctors · ${hospital.count?.appointments ?: 0} appointments",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        item {
            actionError?.let { Text(it, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall) }
        }

        item {
            SectionCard("Change status") {
                OutlinedTextField(
                    reason,
                    { reason = it; reasonError = null },
                    label = { Text("Reason") },
                    modifier = Modifier.fillMaxWidth(),
                    isError = reasonError != null,
                    supportingText = { Text(reasonError ?: "${reason.length}/500") },
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = {
                            reasonError = Validators.lengthRange(reason, 3, 500, "Reason")
                            if (reasonError == null) viewModel.setStatus(hospitalId, "ACTIVE", reason)
                        },
                        modifier = Modifier.weight(1f),
                    ) { Text("Activate") }
                    OutlinedButton(
                        onClick = {
                            reasonError = Validators.lengthRange(reason, 3, 500, "Reason")
                            if (reasonError == null) viewModel.setStatus(hospitalId, "SUSPENDED", reason)
                        },
                        modifier = Modifier.weight(1f),
                    ) { Text("Suspend") }
                }
                OutlinedButton(
                    onClick = {
                        reasonError = Validators.lengthRange(reason, 3, 500, "Reason")
                        if (reasonError == null) viewModel.setStatus(hospitalId, "DEACTIVATED", reason)
                    },
                    modifier = Modifier.fillMaxWidth(),
                ) { Text("Deactivate") }
            }
        }

        item {
            SectionCard("Record payment") {
                OutlinedTextField(
                    paymentNotes,
                    { paymentNotes = it; paymentNotesError = null },
                    label = { Text("Notes") },
                    modifier = Modifier.fillMaxWidth(),
                    isError = paymentNotesError != null,
                    supportingText = { Text(paymentNotesError ?: "${paymentNotes.length}/500") },
                )
                Button(
                    onClick = {
                        paymentNotesError = Validators.lengthRange(paymentNotes, 3, 500, "Notes")
                        if (paymentNotesError == null) viewModel.recordPayment(hospitalId, paymentNotes)
                    },
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text("Record Payment")
                }
            }
        }

        item { Text("History", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold) }

        items(data.events) { event -> EventRow(event) }
    }
}

@Composable
private fun EventRow(event: HospitalLifecycleEventDto) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Column(Modifier.padding(14.dp)) {
            Text(event.type.replace("_", " "), style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
            event.reason?.let { Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
            Text(
                event.changedAt ?: event.createdAt ?: "",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}
