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
import com.coaxn.hospitallogin.ui.common.Validators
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
    var nameError by remember { mutableStateOf<String?>(null) }
    var emailError by remember { mutableStateOf<String?>(null) }
    var phoneError by remember { mutableStateOf<String?>(null) }
    var adminNameError by remember { mutableStateOf<String?>(null) }
    var adminEmailError by remember { mutableStateOf<String?>(null) }
    var adminPasswordError by remember { mutableStateOf<String?>(null) }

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
                OutlinedTextField(
                    name,
                    { name = it; nameError = null },
                    label = { Text("Hospital name") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    isError = nameError != null,
                    supportingText = { nameError?.let { Text(it) } },
                )
                OutlinedTextField(address, { address = it }, label = { Text("Address") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(contactPerson, { contactPerson = it }, label = { Text("Contact person") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(
                    email,
                    { email = it; emailError = null },
                    label = { Text("Email") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    isError = emailError != null,
                    supportingText = { emailError?.let { Text(it) } },
                )
                OutlinedTextField(
                    phone,
                    { phone = it; phoneError = null },
                    label = { Text("Phone") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    isError = phoneError != null,
                    supportingText = { phoneError?.let { Text(it) } },
                )
                OutlinedTextField(timezone, { timezone = it }, label = { Text("Timezone") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
            }
        }

        item {
            SectionCard("Admin account") {
                OutlinedTextField(
                    adminName,
                    { adminName = it; adminNameError = null },
                    label = { Text("Admin name") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    isError = adminNameError != null,
                    supportingText = { adminNameError?.let { Text(it) } },
                )
                OutlinedTextField(
                    adminEmail,
                    { adminEmail = it; adminEmailError = null },
                    label = { Text("Admin email") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    isError = adminEmailError != null,
                    supportingText = { adminEmailError?.let { Text(it) } },
                )
                OutlinedTextField(
                    adminPassword,
                    { adminPassword = it; adminPasswordError = null },
                    label = { Text("Admin password") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    isError = adminPasswordError != null,
                    supportingText = { adminPasswordError?.let { Text(it) } },
                )
                OutlinedTextField(trialDays, { trialDays = it.filter(Char::isDigit) }, label = { Text("Trial days") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                Button(
                    onClick = {
                        nameError = Validators.required(name, "Hospital name")
                        emailError = Validators.email(email, required = false)
                        phoneError = Validators.phone(phone, "Phone", required = false)
                        adminNameError = Validators.required(adminName, "Admin name")
                        adminEmailError = Validators.email(adminEmail)
                        adminPasswordError = Validators.minLength(adminPassword, 8, "Admin password") ?: Validators.required(adminPassword, "Admin password")
                        if (nameError == null && emailError == null && phoneError == null &&
                            adminNameError == null && adminEmailError == null && adminPasswordError == null
                        ) {
                            viewModel.create(
                                name, address.ifBlank { null }, contactPerson.ifBlank { null }, email.ifBlank { null },
                                phone.ifBlank { null }, timezone, adminName, adminEmail, adminPassword,
                                trialDays.toIntOrNull() ?: 14,
                            )
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                ) { Text("Create Hospital") }
            }
        }
    }
}
