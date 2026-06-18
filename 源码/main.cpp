#include "Process.h"

int main()
{
	Process VBA;
	Attach(&VBA);
	printf("VBA的pid : %d\n",VBA.pid);

	u32 baseAddr = 0x005A8F50;
	u32 addr;
	ReadProcessMemory(VBA.hprocess,(void*)baseAddr,&addr,4,NULL);
	addr += 0x244EC;
	u32 pers;

	printf("请输入想要的性格\n");
	printf("0勤奋	5大胆	10胆小	15内敛	 20温和\n");
	printf("1怕寂寞	6坦率	11急躁	16慢吞吞 21温顺\n");
	printf("2勇敢	7悠闲	12认真	17冷静	 22自大\n");
	printf("3固执	8淘气	13爽朗	18害羞	 23慎重\n");
	printf("4顽皮	9乐天	14天真	19马虎	 24浮躁\n");
	scanf("%d",&pers);

	pers = pers + 25 * RandInt(1,RAND_MAX);

	WriteProcessMemory(VBA.hprocess,(void*)addr,&pers,4,NULL);
	system("pause");
	return 0;
}