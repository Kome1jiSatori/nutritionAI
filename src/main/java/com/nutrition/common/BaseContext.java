package com.nutrition.common;

public class BaseContext {

    public static ThreadLocal<Long> threadLocal = new ThreadLocal<>();

    public static ThreadLocal<String> taskIdThreadLocal = new ThreadLocal<>();

    public static void setCurrentId(Long id) {
        threadLocal.set(id);
    }

    public static Long getCurrentId() {
        return threadLocal.get();
    }

    public static void setTaskId(String id) {
        taskIdThreadLocal.set(id);
    }

    public static String getTaskId() {
        return taskIdThreadLocal.get();
    }

    public static void removeCurrentId() {
        threadLocal.remove();
    }

}
