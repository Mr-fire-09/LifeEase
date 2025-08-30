import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { insertTaskSchema, type InsertTask, type Task } from "@shared/schema";
import { z } from "zod";

interface TaskModalProps {
  task?: Task | null;
  onClose: () => void;
}

const taskFormSchema = insertTaskSchema.extend({
  dueDate: z.string().optional(),
});

type TaskFormData = z.infer<typeof taskFormSchema>;

export default function TaskModal({ task, onClose }: TaskModalProps) {
  const [selectedPriority, setSelectedPriority] = useState<string>(task?.priority || "medium");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<TaskFormData>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: task?.title || "",
      description: task?.description || "",
      category: task?.category || "personal",
      priority: task?.priority || "medium",
      dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().slice(0, 16) : "",
    },
  });

  useEffect(() => {
    if (task) {
      form.reset({
        title: task.title,
        description: task.description || "",
        category: task.category,
        priority: task.priority,
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 16) : "",
      });
      setSelectedPriority(task.priority);
    }
  }, [task, form]);

  const createTaskMutation = useMutation({
    mutationFn: async (data: InsertTask) => {
      await apiRequest("POST", "/api/tasks", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/stats"] });
      toast({
        title: "Success",
        description: "Task created successfully!",
      });
      onClose();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create task",
        variant: "destructive",
      });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async (data: Partial<InsertTask>) => {
      if (!task) throw new Error("No task to update");
      await apiRequest("PUT", `/api/tasks/${task.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/stats"] });
      toast({
        title: "Success",
        description: "Task updated successfully!",
      });
      onClose();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update task",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: TaskFormData) => {
    const taskData: InsertTask = {
      ...data,
      priority: selectedPriority as "low" | "medium" | "high",
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
    };

    if (task) {
      updateTaskMutation.mutate(taskData);
    } else {
      createTaskMutation.mutate(taskData);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-destructive/20 text-destructive border-destructive/30";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-600";
      case "low":
        return "bg-secondary/20 text-secondary border-secondary/30";
      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  const priorities = [
    { value: "low", label: "Low", color: "text-secondary" },
    { value: "medium", label: "Medium", color: "text-yellow-600" },
    { value: "high", label: "High", color: "text-destructive" },
  ];

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="task-modal">
        <DialogHeader>
          <DialogTitle>
            {task ? "Edit Task" : "Add New Task"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="title" className="text-sm font-medium text-foreground">
              Task Title
            </Label>
            <Input
              id="title"
              placeholder="Enter task title..."
              {...form.register("title")}
              className="mt-1"
              data-testid="input-task-title"
            />
            {form.formState.errors.title && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="description" className="text-sm font-medium text-foreground">
              Description (Optional)
            </Label>
            <Textarea
              id="description"
              placeholder="Enter task description..."
              {...form.register("description")}
              className="mt-1"
              rows={3}
              data-testid="textarea-task-description"
            />
          </div>

          <div>
            <Label htmlFor="category" className="text-sm font-medium text-foreground">
              Category
            </Label>
            <Select 
              value={form.watch("category")} 
              onValueChange={(value) => form.setValue("category", value)}
            >
              <SelectTrigger className="mt-1" data-testid="select-task-category">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="work">Work</SelectItem>
                <SelectItem value="personal">Personal</SelectItem>
                <SelectItem value="health">Health</SelectItem>
                <SelectItem value="learning">Learning</SelectItem>
                <SelectItem value="finance">Finance</SelectItem>
                <SelectItem value="social">Social</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium text-foreground">Priority</Label>
            <div className="grid grid-cols-3 gap-2 mt-1">
              {priorities.map((priority) => (
                <Button
                  key={priority.value}
                  type="button"
                  variant={selectedPriority === priority.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setSelectedPriority(priority.value);
                    form.setValue("priority", priority.value as "low" | "medium" | "high");
                  }}
                  className={`${
                    selectedPriority === priority.value 
                      ? getPriorityColor(priority.value)
                      : "border-2 hover:border-primary"
                  } transition-colors`}
                  data-testid={`button-priority-${priority.value}`}
                >
                  <span className={priority.color}>{priority.label}</span>
                </Button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="dueDate" className="text-sm font-medium text-foreground">
              Due Date (Optional)
            </Label>
            <Input
              id="dueDate"
              type="datetime-local"
              {...form.register("dueDate")}
              className="mt-1"
              data-testid="input-task-due-date"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-border">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              data-testid="button-cancel-task"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createTaskMutation.isPending || updateTaskMutation.isPending}
              className="bg-primary hover:bg-primary/90"
              data-testid="button-save-task"
            >
              {createTaskMutation.isPending || updateTaskMutation.isPending ? (
                <>
                  <i className="fas fa-spinner animate-spin mr-2"></i>
                  {task ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>
                  <i className="fas fa-save mr-2"></i>
                  {task ? "Update Task" : "Create Task"}
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
