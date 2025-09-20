import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

class WalletPage extends StatefulWidget {
  const WalletPage({super.key});

  @override
  State<WalletPage> createState() => _WalletPageState();
}

class _WalletPageState extends State<WalletPage> {
  double walletBalance = 0.0;
  List<Map<String, dynamic>> recentTransactions = [];
  bool isLoading = true;
  bool hasError = false;

  @override
  void initState() {
    super.initState();
    _fetchWalletData();
  }

  /// Fetch wallet balance and transactions from backend
  Future<void> _fetchWalletData() async {
    try {
      final response = await http.get(
        Uri.parse(
            "http://your-api.com/wallet"), // 🔹 Replace with your backend endpoint
      );

      if (response.statusCode == 200) {
        final data = json.decode(response.body);

        setState(() {
          walletBalance = (data['balance'] ?? 0).toDouble();
          recentTransactions =
              List<Map<String, dynamic>>.from(data['transactions'] ?? []);
          isLoading = false;
        });
      } else {
        throw Exception("Failed to load wallet data");
      }
    } catch (e) {
      setState(() {
        hasError = true;
        isLoading = false;
      });
    }
  }

  void _onTopUpPressed(BuildContext context) async {
    // Example: call API to top-up wallet
    final response = await http.post(
      Uri.parse("http://localhost:5000/wallet/topup"),
      headers: {"Content-Type": "application/json"},
      body: jsonEncode({"amount": 500}), // Example amount
    );

    if (response.statusCode == 200) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Wallet topped up successfully!')),
      );
      _fetchWalletData(); // Refresh balance & transactions
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Failed to top-up wallet.')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final ColorScheme colorScheme =
        ColorScheme.fromSeed(seedColor: Colors.deepPurple);

    return Scaffold(
      appBar: AppBar(
        title: const Text('My Wallet'),
        backgroundColor: colorScheme.primary,
      ),
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            colors: [Color(0xFFFFA500), Colors.white],
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
          ),
        ),
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: isLoading
              ? const Center(child: CircularProgressIndicator())
              : hasError
                  ? const Center(child: Text("Failed to load wallet data."))
                  : Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        // Wallet Balance
                        Card(
                          color: colorScheme.primaryContainer,
                          elevation: 2,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Padding(
                            padding: const EdgeInsets.all(20.0),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('Wallet Balance',
                                    style: TextStyle(fontSize: 18)),
                                const SizedBox(height: 10),
                                Text(
                                  'LKR ${walletBalance.toStringAsFixed(2)}',
                                  style: TextStyle(
                                    fontSize: 28,
                                    fontWeight: FontWeight.bold,
                                    color: colorScheme.primary,
                                  ),
                                ),
                                const SizedBox(height: 10),
                                ElevatedButton.icon(
                                  onPressed: () => _onTopUpPressed(context),
                                  icon: const Icon(
                                      Icons.add_circle_outline_outlined,
                                      color: Colors.white),
                                  label: const Text('Top-Up Wallet'),
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: colorScheme.primary,
                                    foregroundColor: colorScheme.onPrimary,
                                  ),
                                )
                              ],
                            ),
                          ),
                        ),
                        const SizedBox(height: 20),

                        // Recent Transactions
                        const Text(
                          'Recent Transactions',
                          style: TextStyle(
                              fontSize: 18, fontWeight: FontWeight.w600),
                        ),
                        const SizedBox(height: 10),
                        Expanded(
                          child: recentTransactions.isEmpty
                              ? const Center(
                                  child: Text("No transactions found."))
                              : ListView.builder(
                                  itemCount: recentTransactions.length,
                                  itemBuilder: (context, index) {
                                    final transaction =
                                        recentTransactions[index];
                                    final isTopUp =
                                        transaction['type'] == 'Top-Up';
                                    return Card(
                                      elevation: 2,
                                      margin: const EdgeInsets.symmetric(
                                          vertical: 6),
                                      child: ListTile(
                                        leading: Icon(
                                          isTopUp
                                              ? Icons.account_balance_wallet
                                              : Icons.tour,
                                          color: colorScheme.primary,
                                        ),
                                        title: Text(isTopUp
                                            ? 'Top-Up'
                                            : 'Tour Payment'),
                                        subtitle: isTopUp
                                            ? Text(
                                                'Date: ${transaction['date']}')
                                            : Text(
                                                'From ${transaction['departure']} to ${transaction['arrival']}\nDate: ${transaction['date']}',
                                              ),
                                        trailing: Text(
                                          'LKR ${transaction['amount']}',
                                          style: TextStyle(
                                            color: isTopUp
                                                ? Colors.green
                                                : Colors.red,
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                        isThreeLine: !isTopUp,
                                      ),
                                    );
                                  },
                                ),
                        ),
                      ],
                    ),
        ),
      ),
    );
  }
}


// backend jsoon File

// {
//   "balance": 2500.00,
//   "transactions": [
//     { "type": "Top-Up", "amount": "150", "date": "2025-07-25" },
//     { "type": "Tour Payment", "amount": "50", "departure": "FOE", "arrival": "Senate", "date": "2025-07-24" }
//   ]
// }
