package com.coaxn.hospitallogin.ui.superadmin

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.ui.settings.SectionCard

@Composable
fun NewHospitalScreen(onCreated: () -> Unit, viewModel: NewHospitalViewModel = viewModel()) {
    val error by viewModel.error.collectAsState()
    val created by viewModel.created.collectAsState()

    LaunchedEffect(created) { if (created) onCreated() }

    var name by remember { mutableStateOf("") }
    var address by remember { mutableStateOf("") }
    var contactPerson by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("") }
    var timezone by remember { mutableStateOf("Asia/Kolkata") }
    var adminName by remember { mutableStateOf("") }
    var adminEmail by remember { mutableStateOf("") }
    var adminPassword by remember { mutableStateOf("") }
    var trialDays by remember { mutableStateOf("14") }

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item {
            Column {
                Text("Add Hospital", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                Text(
                    "Onboard a new hospital onto the Coaxn platform.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        item {
            SectionCard("Hospital details") {
                error?.let { Text(it, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall) }
                OutlinedTextField(name, { name = it }, label = { Text("Hospital name") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(address, { address = it }, label = { Text("Address") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(contactPerson, { contactPerson = it }, label = { Text("Contact person") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(email, { email = it }, label = { Text("Email") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(phone, { phone = it }, label = { Text("Phone") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(timezone, { timezone = it }, label = { Text("Timezone") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
            }
        }

        item {
            SectionCard("Admin account") {
                OutlinedTextField(adminName, { adminName = it }, label = { Text("Admin name") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(adminEmail, { adminEmail = it }, label = { Text("Admin email") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(adminPassword, { adminPassword = it }, label = { Text("Admin password") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(trialDays, { trialDays = it.filter(Char::isDigit) }, label = { Text("Trial days") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                Button(
                    onClick = {
                        viewModel.create(
                            name, address.ifBlank { null }, contactPerson.ifBlank { null }, email.ifBlank { null },
                            phone.ifBlank { null }, timezone, adminName, adminEmail, adminPassword,
                            trialDays.toIntOrNull() ?: 14,
                        )
                    },
                    modifier = Modifier.fillMaxWidth(),
                ) { Text("Create Hospital") }
            }
        }
    }
}
