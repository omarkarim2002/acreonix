import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function StatsCard({ title, value, icon: Icon, gradient, trend, details }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Card className="relative overflow-hidden bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer hover:border-slate-300">
          <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${gradient} opacity-10 rounded-full transform translate-x-8 -translate-y-8`} />
          
          <CardContent className="p-6 relative">
            <div className="flex justify-between items-start mb-4">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
                  {title}
                </p>
                <p className="text-3xl font-bold text-slate-800">
                  {value}
                </p>
              </div>
              <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} shadow-lg`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
            </div>
            
            {trend && (
              <div className="flex items-center gap-2 mt-4">
                <TrendingUp className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium text-slate-600">{trend}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className={`p-2 rounded-lg bg-gradient-to-br ${gradient}`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            {title}
          </DialogTitle>
          <DialogDescription asChild>
            <div className="pt-4 text-base text-slate-700 space-y-2">
              {details}
            </div>
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}