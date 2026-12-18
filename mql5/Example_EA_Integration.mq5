//+------------------------------------------------------------------+
//| Example_EA_Integration.mq5 — Safe licensing integration pattern  |
//+------------------------------------------------------------------+
#define STARTREND_PRODUCT_CODE "STR_GOLD"
#include <STARTREND_License.mqh>

int OnInit()
{
   License_Initialize();
   return INIT_SUCCEEDED;
}

void OnTick()
{
   License_Check();

   // Only NEW entries are gated
   if(License_CanOpenNewTrades())
   {
      // ... your original new-entry strategy logic here ...
   }

   // Existing position management ALWAYS runs
   if(License_CanManageExistingTrades())
   {
      // ... your original SL / TP / basket / recovery / exit logic here ...
   }
}

void OnDeinit(const int reason)
{
   License_Shutdown();
}
