#ifndef _PROCESS_
#define _PROCESS_
#include <windows.h>
#include <stdio.h>
#include <time.h>
#include <stdlib.h>
typedef unsigned int u32;

struct Process
{
	DWORD pid;		//进程pid
	HWND hWnd;		//窗口句柄
	HANDLE hprocess;//进程句柄
};

BOOL Attach(Process *process)
{
	//根据标题找到窗口句柄
	process->hWnd = FindWindow(NULL,"VisualBoyAdvance");
	if(process->hWnd == NULL)
	{
		printf("未找到窗口！\n");
		system("pause");
		exit(-1);
	}
	//根据窗口句柄找到进程pid
	GetWindowThreadProcessId(process->hWnd,&(process->pid));
	//根据pid打开进程
	process->hprocess = OpenProcess(PROCESS_ALL_ACCESS,FALSE,process->pid);
	return TRUE;
}

int RandInt(int lower,int upper)//[lower,upper]
{
	int n;
	srand((u32)time(NULL));
	n = rand()%(lower+upper) + lower;
	return n;
}

#endif //_PROCESS_