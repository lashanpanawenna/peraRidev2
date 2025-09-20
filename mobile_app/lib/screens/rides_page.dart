import 'package:flutter/material.dart';
import 'qr_code_scanner_page.dart';
// import 'onboarding_screen.dart';

class RidesPage extends StatefulWidget {
  const RidesPage({super.key});

  @override
  State<RidesPage> createState() => _RidesPageState();
}

class _RidesPageState extends State<RidesPage> {
  final PageController _pageController = PageController();
  int _currentPage = 0;

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: Column(
          children: [
            Expanded(
              child: PageView(
                controller: _pageController,
                onPageChanged: (int page) {
                  setState(() {
                    _currentPage = page;
                  });
                },
                children: [
                  _buildPage(
                    'Check Wallet',
                    'Add your payment method Or check your existing wallet to start riding with us',
                    'assets/images/bicycle2.png',
                    pageType: PageType.wallet,
                  ),
                  _buildPage(
                    'Locate',
                    'Find nearby bicycles easily using the map and locate to a staion',
                    'assets/images/bicycle2.png',
                    pageType: PageType.locate,
                  ),
                  _buildPage(
                    'Scan QR',
                    'Scan the QR code on the dock to start release the lock.',
                    'assets/images/bicycle2.png',
                    pageType: PageType.scan,
                  ),
                  _buildPage(
                    'Unlock',
                    'If you have recieved the notification of successfully unlocked ,now you have to pull up the bar to get the bike',
                    'assets/images/bicycle2.png',
                    pageType: PageType.unlock,
                  ),
                  _buildPage(
                    'Get Started',
                    'Ready to ride? Let\'s get started with your eco-friendly journey!',
                    'assets/images/bicycle2.png',
                    pageType: PageType.getStarted,
                  ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(20.0),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  TextButton(
                    onPressed: () {
                      if (_currentPage > 0) {
                        _pageController.previousPage(
                          duration: const Duration(milliseconds: 300),
                          curve: Curves.easeInOut,
                        );
                      }
                    },
                    child: Text(
                      _currentPage == 4 ? '' : 'Skip',
                      style: TextStyle(
                        color: Colors.grey[600],
                        fontSize: 16,
                      ),
                    ),
                  ),
                  Row(
                    children: List.generate(
                      5,
                      (index) => Container(
                        margin: const EdgeInsets.symmetric(horizontal: 4),
                        width: 8,
                        height: 8,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: _currentPage == index
                              ? Colors.purple
                              : Colors.grey[300],
                        ),
                      ),
                    ),
                  ),
                  TextButton(
                    onPressed: () {
                      if (_currentPage < 4) {
                        _pageController.nextPage(
                          duration: const Duration(milliseconds: 300),
                          curve: Curves.easeInOut,
                        );
                      }
                    },
                    child: Text(
                      _currentPage == 4 ? 'Get Started' : 'Next',
                      style: const TextStyle(
                        color: Colors.purple,
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPage(String title, String description, String imagePath,
      {required PageType pageType}) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 40.0, vertical: 20.0),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Stack(
            alignment: Alignment.center,
            children: [
              Container(
                width: double.infinity,
                height: 250,
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.center,
                    colors: [
                      Colors.orangeAccent,
                      Colors.white,
                    ],
                  ),
                  borderRadius: BorderRadius.circular(20),
                ),
              ),
              _buildPageContent(pageType),
            ],
          ),
          const SizedBox(height: 30),
          Text(
            title,
            style: const TextStyle(
              fontSize: 24,
              fontWeight: FontWeight.bold,
              color: Colors.black87,
            ),
          ),
          const SizedBox(height: 15),
          Text(
            description,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 16,
              color: Colors.grey[600],
              height: 1.5,
            ),
          ),
          if (pageType == PageType.getStarted)
            Padding(
              padding: const EdgeInsets.only(top: 20),
              child: ElevatedButton(
                onPressed: () {
                  Navigator.push(
                    context,
                    MaterialPageRoute(builder: (context) => QRScannerScreen()),
                    // const OtpVerificationScreen1()),
                  );
                  // Handle get started action
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.purple,
                  padding:
                      const EdgeInsets.symmetric(horizontal: 40, vertical: 15),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(30),
                  ),
                ),
                child: const Text(
                  'Start Riding',
                  style: TextStyle(
                    fontSize: 18,
                    color: Colors.white,
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildPageContent(PageType pageType) {
    switch (pageType) {
      case PageType.wallet:
        return Container(
          width: 200,
          height: 200,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(20),
          ),
          child: const Icon(
            Icons.account_balance_wallet,
            size: 100,
            color: Colors.purple,
          ),
        );
      case PageType.locate:
        return Container(
          padding: const EdgeInsets.all(30),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(15),
            boxShadow: [],
          ),
          child: Image.asset(
            'assets/images/bike1.png',
            height: 200,
          ),
        );
      case PageType.unlock:
        return Container(
          padding: const EdgeInsets.all(30),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(15),
            boxShadow: [],
          ),
          child: Image.asset(
            'assets/images/bike3.png',
            height: 200,
          ),
        );
      case PageType.scan:
        return Container(
          width: 200,
          height: 200,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(20),
          ),
          child: Image.asset(
            'assets/images/scan.png',
            height: 150,
          ),
        );

      case PageType.getStarted:
        return Container(
          padding: const EdgeInsets.all(30),
          child: Image.asset(
            'assets/images/bicycle2.png',
            height: 180,
          ),
        );
    }
  }
}

enum PageType {
  wallet,
  locate,
  unlock,
  scan,
  getStarted,
}
