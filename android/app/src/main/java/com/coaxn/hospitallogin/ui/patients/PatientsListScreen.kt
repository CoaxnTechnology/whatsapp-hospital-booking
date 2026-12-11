package com.coaxn.hospitallogin.ui.patients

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
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Clear
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.PatientDto
import com.coaxn.hospitallogin.ui.common.EmptyState
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.PollWhileVisible
import com.coaxn.hospitallogin.ui.common.RefreshOnResume
import com.coaxn.hospitallogin.ui.common.UiState

private val AvatarColors = listOf(
    Color(0xFF2563EB) to Color(0xFFDBEAFE),
    Color(0xFF7C3AED) to Color(0xFFEDE9FE),
    Color(0xFFDB2777) to Color(0xFFFCE7F3),
    Color(0xFF0891B2) to Color(0xFFCFFAFE),
    Color(0xFFD97706) to Color(0xFFFEF3C7),
    Color(0xFF059669) to Color(0xFFD1FAE5),
)

@Composable
fun PatientsListScreen(onOpenPatient: (String) -> Unit, viewModel: PatientsListViewModel = viewModel()) {
    val state by viewModel.state.collectAsState()
    var query by remember { mutableStateOf("") }
    RefreshOnResume { viewModel.reloadOnResume(query.ifBlank { null }) }
    PollWhileVisible { viewModel.load(query.ifBlank { null }, silent = true) }

    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        OutlinedTextField(
            value = query,
            onValueChange = { query = it; viewModel.search(it) },
            placeholder = { Text("Search name or mobile", maxLines = 1, overflow = TextOverflow.Ellipsis) },
            leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
            trailingIcon = {
                if (query.isNotEmpty()) {
                    IconButton(onClick = { query = ""; viewModel.search("") }) {
                        Icon(Icons.Filled.Clear, contentDescription = "Clear search")
                    }
                }
            },
            singleLine = true,
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth(),
        )

        when (val s = state) {
            is UiState.Loading -> FullScreenLoading()
            is UiState.Error -> FullScreenError(s.message, onRetry = { viewModel.load(query.ifBlank { null }) })
            is UiState.Success -> {
                if (s.data.isEmpty()) {
                    EmptyState("No patients found.")
                } else {
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        items(s.data) { patient -> PatientRow(patient, onClick = { onOpenPatient(patient.id) }) }
                    }
                }
            }
        }
    }
}

@Composable
private fun PatientRow(patient: PatientDto, onClick: () -> Unit) {
    val (fg, bg) = AvatarColors[(patient.name.hashCode().takeIf { it != Int.MIN_VALUE } ?: 0).let { kotlin.math.abs(it) } % AvatarColors.size]
    val initial = patient.name.trim().firstOrNull()?.uppercaseChar()?.toString() ?: "?"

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
                modifier = Modifier.size(46.dp).clip(CircleShape).background(bg),
                contentAlignment = Alignment.Center,
            ) {
                Text(initial, color = fg, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.titleMedium)
            }
            Column(Modifier.weight(1f)) {
                Text(patient.name, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                val details = listOfNotNull(
                    patient.mobileNumber,
                    patient.age?.let { "$it yrs" },
                    patient.gender,
                ).joinToString(" · ")
                Text(details, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            Icon(
                Icons.Filled.ChevronRight,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(20.dp),
            )
        }
    }
}
