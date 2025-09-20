import 'package:flutter/material.dart';
import 'home_page.dart';

enum RideStatus { unlocked, riding, returned }

class RideStatusPage extends StatefulWidget {
  final RideStatus status;

  const RideStatusPage({Key? key, required this.status}) : super(key: key);

  @override
  State<RideStatusPage> createState() => _RideStatusPageState();
}

class _RideStatusPageState extends State<RideStatusPage>
    with SingleTickerProviderStateMixin {
  late AnimationController _progressController;
  late Animation<double> _progressAnimation;
  double _previousProgress = 0.0;

  @override
  void initState() {
    super.initState();
    _initializeProgress();
  }

  void _initializeProgress() {
    _progressController = AnimationController(
      duration: const Duration(milliseconds: 1500),
      vsync: this,
    );

    double targetProgress = _getTargetProgress();

    _progressAnimation = Tween<double>(
      begin: _previousProgress,
      end: targetProgress,
    ).animate(CurvedAnimation(
      parent: _progressController,
      curve: Curves.easeInOut,
    ));

    _previousProgress = targetProgress;
    _progressController.forward();
  }

  double _getTargetProgress() {
    switch (widget.status) {
      case RideStatus.unlocked:
        return 0.33;
      case RideStatus.riding:
        return 0.66;
      case RideStatus.returned:
        return 1.0;
    }
  }

  @override
  void dispose() {
    _progressController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return WillPopScope(
      onWillPop: () async => false, // Prevent back button
      child: Scaffold(
        backgroundColor: Colors.white,
        // Remove default back button
        appBar: AppBar(
          automaticallyImplyLeading: false,
          backgroundColor: Colors.transparent,
          elevation: 0,
        ),
        body: SafeArea(
          child: Column(
            children: [
              AnimatedBuilder(
                animation: _progressAnimation,
                builder: (context, child) {
                  return LinearProgressIndicator(
                    value: _progressAnimation.value,
                    backgroundColor: Colors.grey[200],
                    valueColor: const AlwaysStoppedAnimation<Color>(
                        Colors.orangeAccent),
                    minHeight: 8,
                  );
                },
              ),
              Expanded(
                child: _buildContent(),
              ),
            ],
          ),
        ),
      ),
    );
  }
  // @override
  // Widget build(BuildContext context) {
  //   return Scaffold(
  //     backgroundColor: Colors.white,
  //     body: SafeArea(
  //       child: Column(
  //         children: [
  //           AnimatedBuilder(
  //             animation: _progressAnimation,
  //             builder: (context, child) {
  //               return LinearProgressIndicator(
  //                 value: _progressAnimation.value,
  //                 backgroundColor: Colors.grey[200],
  //                 valueColor:
  //                     const AlwaysStoppedAnimation<Color>(Colors.orangeAccent),
  //                 minHeight: 8,
  //               );
  //             },
  //           ),
  //           Expanded(
  //             child: _buildContent(),
  //           ),
  //         ],
  //       ),
  //     ),
  //   );
  // }

  Widget _buildContent() {
    String title;
    String description;
    String imagePath;
    Color gradientColor;
    Widget? actionButton;

    switch (widget.status) {
      case RideStatus.unlocked:
        title = 'Bike Unlocked';
        description =
            'Your bike has been successfully unlocked. You can now start your ride!';
        imagePath = 'assets/images/bike3.png';
        gradientColor = Colors.green;
        actionButton = _buildActionButton('Start Ride', () {
          Navigator.pushReplacement(
            context,
            MaterialPageRoute(
              builder: (context) => RideStatusPage(status: RideStatus.riding),
            ),
          );
        });
        break;
      case RideStatus.riding:
        title = 'Riding';
        description =
            'Enjoy your ride! Remember to follow traffic rules and stay safe.';
        imagePath = 'assets/images/bicycle2.png';
        gradientColor = Colors.purple;
        actionButton = _buildActionButton('End Ride', () {
          Navigator.pushReplacement(
            context,
            MaterialPageRoute(
              builder: (context) => RideStatusPage(status: RideStatus.returned),
            ),
          );
        });
        break;
      case RideStatus.returned:
        title = 'Bike Returned';
        description =
            'Thank you for riding with us! Your ride has been completed successfully.';
        imagePath = 'assets/images/bicycle2.png';
        gradientColor = Colors.purple;
        actionButton = _buildActionButton('Done', () {
          Navigator.of(context).pushAndRemoveUntil(
            MaterialPageRoute(
              builder: (context) =>
                  const HomePage(), // Replace with your HomePage widget
            ),
            (route) => false, // This removes all previous routes
          );
          // Navigator.popUntil(context, (route) => route.isFirst);
        });
        break;
    }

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
                      gradientColor.withOpacity(0.3),
                      Colors.white,
                    ],
                  ),
                  borderRadius: BorderRadius.circular(20),
                ),
              ),
              Image.asset(
                imagePath,
                height: 200,
                fit: BoxFit.contain,
              ),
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
          if (actionButton != null)
            Padding(
              padding: const EdgeInsets.only(top: 30),
              child: actionButton,
            ),
        ],
      ),
    );
  }

  Widget _buildActionButton(String text, VoidCallback onPressed) {
    return ElevatedButton(
      onPressed: onPressed,
      style: ElevatedButton.styleFrom(
        backgroundColor: Colors.purple,
        padding: const EdgeInsets.symmetric(horizontal: 40, vertical: 15),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(30),
        ),
      ),
      child: Text(
        text,
        style: const TextStyle(
          fontSize: 18,
          color: Colors.white,
        ),
      ),
    );
  }
}
