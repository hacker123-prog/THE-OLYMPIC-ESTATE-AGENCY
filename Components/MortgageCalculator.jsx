import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Calculator, Home, TrendingUp, DollarSign } from 'lucide-react';

export default function MortgageCalculator({ propertyPrice }) {
  const [price, setPrice] = useState(propertyPrice || 10000000);
  const [downPayment, setDownPayment] = useState(20);
  const [interestRate, setInterestRate] = useState(12);
  const [years, setYears] = useState(20);

  const principal = price - (price * downPayment / 100);
  const monthlyRate = interestRate / 100 / 12;
  const numPayments = years * 12;
  const monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1);

  const formatPrice = (value) => {
    if (value >= 10000000) return `${(value / 10000000).toFixed(2)} Crore`;
    if (value >= 100000) return `${(value / 100000).toFixed(2)} Lac`;
    return value.toLocaleString();
  };

  return (
    <Card className="border-0 shadow-lg rounded-2xl">
      <CardHeader className="bg-gradient-to-r from-[#1a365d] to-[#2a4a7d] text-white rounded-t-2xl">
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5" />
          Mortgage Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div>
          <Label className="text-gray-700 font-medium">Property Price (PKR)</Label>
          <Input
            type="number"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            className="mt-2 h-11 border-gray-200 focus:border-amber-500 focus:ring-amber-500"
          />
        </div>

        <div>
          <Label className="text-gray-700 font-medium">Down Payment: {downPayment}%</Label>
          <Slider
            value={[downPayment]}
            onValueChange={(v) => setDownPayment(v[0])}
            min={10}
            max={50}
            step={5}
            className="mt-2 [&_.bg-primary]:bg-amber-500 [&_.bg-primary/20]:bg-amber-100 [&_.border-primary/50]:border-amber-500 [&_&:hover_.bg-primary]:bg-amber-600"
          />
          <p className="text-sm text-gray-600 mt-2 flex items-center gap-1">
            <DollarSign className="w-4 h-4" />
            PKR {formatPrice(price * downPayment / 100)}
          </p>
        </div>

        <div>
          <Label className="text-gray-700 font-medium">Interest Rate: {interestRate}%</Label>
          <Slider
            value={[interestRate]}
            onValueChange={(v) => setInterestRate(v[0])}
            min={5}
            max={20}
            step={0.5}
            className="mt-2 [&_.bg-primary]:bg-amber-500 [&_.bg-primary/20]:bg-amber-100 [&_.border-primary/50]:border-amber-500 [&_&:hover_.bg-primary]:bg-amber-600"
          />
        </div>

        <div>
          <Label className="text-gray-700 font-medium">Loan Period: {years} years</Label>
          <Slider
            value={[years]}
            onValueChange={(v) => setYears(v[0])}
            min={5}
            max={30}
            step={5}
            className="mt-2 [&_.bg-primary]:bg-amber-500 [&_.bg-primary/20]:bg-amber-100 [&_.border-primary/50]:border-amber-500 [&_&:hover_.bg-primary]:bg-amber-600"
          />
        </div>

        <div className="pt-6 border-t border-gray-200">
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-6 border border-amber-200">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-700">Monthly Payment</p>
              <TrendingUp className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-3xl font-bold text-[#1a365d] mb-2">
              PKR {isNaN(monthlyPayment) ? '0' : Math.round(monthlyPayment).toLocaleString()}
            </p>
            <p className="text-xs text-gray-500">Estimated monthly EMI</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Home className="w-4 h-4 text-blue-600" />
                <p className="text-xs text-gray-600 font-medium">Loan Amount</p>
              </div>
              <p className="font-bold text-gray-900">PKR {formatPrice(principal)}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-4 h-4 text-green-600" />
                <p className="text-xs text-gray-600 font-medium">Total Payment</p>
              </div>
              <p className="font-bold text-gray-900">PKR {formatPrice(monthlyPayment * numPayments)}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Calculator className="w-4 h-4 text-purple-600" />
                <p className="text-xs text-gray-600 font-medium">Total Interest</p>
              </div>
              <p className="font-bold text-gray-900">PKR {formatPrice((monthlyPayment * numPayments) - principal)}</p>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
            <p className="text-xs text-blue-800 font-medium mb-2"> Quick Tips:</p>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>• Higher down payment reduces monthly EMI</li>
              <li>• Longer loan period = lower EMI but more interest</li>
              <li>• Consider 20-30% of monthly income for EMI</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}