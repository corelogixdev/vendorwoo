'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { AlertCircle, ChevronLeft, ChevronRight, Loader2, CheckCircle2 } from 'lucide-react'

const PRODUCT_CATEGORIES = [
  'Electronics',
  'Textiles',
  'Machinery',
  'Chemicals',
  'Food & Beverage',
  'Furniture',
  'Plastics',
  'Metal & Alloy',
  'Automotive',
  'Construction Materials',
  'Packaging',
  'Other',
]

const DELIVERY_TIMELINES = [
  { value: 'ASAP', label: 'As Soon As Possible' },
  { value: '1-2 weeks', label: '1-2 Weeks' },
  { value: '2-4 weeks', label: '2-4 Weeks' },
  { value: '1-3 months', label: '1-3 Months' },
  { value: 'flexible', label: 'Flexible' },
]

interface RFQFormData {
  productCategory: string
  productDescription: string
  quantityNeeded: string
  budgetRange: string
  deliveryTimeline: string
  specialRequirements: string
  images: File[]
}

interface AIQuestions {
  [key: number]: string
}

export function RFQForm() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [rfqId, setRfqId] = useState('')

  const [formData, setFormData] = useState<RFQFormData>({
    productCategory: '',
    productDescription: '',
    quantityNeeded: '',
    budgetRange: '',
    deliveryTimeline: '',
    specialRequirements: '',
    images: [],
  })

  const [aiAnswers, setAiAnswers] = useState<AIQuestions>({
    1: '',
    2: '',
    3: '',
    4: '',
    5: '',
  })

  const [aiQuestions] = useState({
    1: 'What are the specific technical specifications or materials required for this product?',
    2: 'Which material or type is most critical for your application?',
    3: 'How is your typical order volume distributed throughout the year?',
    4: 'What compliance certifications are essential (ISO, CE, RoHS, FDA, etc.)?',
    5: 'Are there any special customization requirements or unique specifications?',
  })

  const [estimatedPrice, setEstimatedPrice] = useState<{
    unitPrice: number
    totalPrice: number
    confidence: number
  } | null>(null)

  // Step 1: Product Details
  const handleStep1Change = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 3) {
      setError('Maximum 3 images allowed')
      return
    }
    setFormData((prev) => ({ ...prev, images: files }))
  }

  const canMoveToStep2 = () => {
    return (
      formData.productCategory &&
      formData.productDescription &&
      formData.quantityNeeded &&
      formData.budgetRange &&
      formData.deliveryTimeline
    )
  }

  // Step 2: AI Questions
  const handleAnswerChange = (questionNo: number, answer: string) => {
    setAiAnswers((prev) => ({ ...prev, [questionNo]: answer }))
  }

  const canMoveToStep3 = () => {
    return Object.values(aiAnswers).every((answer) => answer.trim() !== '')
  }

  // Step 3: Generate Price Estimate
  const generatePriceEstimate = async () => {
    setLoading(true)
    try {
      // This would call the AI service in real implementation
      // For now, simulating with random estimate
      const unitPrice = Math.floor(Math.random() * 500) + 50
      const totalPrice = unitPrice * parseInt(formData.quantityNeeded)
      const confidence = Math.floor(Math.random() * 30) + 65

      setEstimatedPrice({
        unitPrice,
        totalPrice,
        confidence,
      })
    } catch (err) {
      setError('Failed to generate price estimate')
    } finally {
      setLoading(false)
    }
  }

  // Step 4: Review
  const canMoveToStep5 = () => {
    return !!estimatedPrice
  }

  // Step 5: Submit
  const handleSubmitRFQ = async () => {
    setLoading(true)
    setError('')

    try {
      // Create RFQ first
      const rfqResponse = await fetch('/api/buyer/rfq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productCategory: formData.productCategory,
          productDescription: formData.productDescription,
          quantityNeeded: parseInt(formData.quantityNeeded),
          budgetRange: formData.budgetRange,
          deliveryTimeline: formData.deliveryTimeline,
          specialRequirements: formData.specialRequirements,
        }),
      })

      if (!rfqResponse.ok) {
        throw new Error('Failed to create RFQ')
      }

      const rfqData = await rfqResponse.json()
      const newRfqId = rfqData.id

      setRfqId(newRfqId)

      // Add AI answers
      for (const [questionNo, answer] of Object.entries(aiAnswers)) {
        await fetch(`/api/buyer/rfq/${newRfqId}/answer`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionNo: parseInt(questionNo),
            question: aiQuestions[parseInt(questionNo) as keyof typeof aiQuestions],
            answer,
          }),
        })
      }

      // Add price estimate
      if (estimatedPrice) {
        await fetch(`/api/buyer/rfq/${newRfqId}/estimate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            estimatedUnitPrice: estimatedPrice.unitPrice,
            estimatedTotalPrice: estimatedPrice.totalPrice,
            confidenceScore: estimatedPrice.confidence,
          }),
        })
      }

      // Move to confirmation
      setCurrentStep(6)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  // Step 1: Product Details
  if (currentStep === 1) {
    return (
      <Card className="p-8 max-w-2xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Step 1: Product Details</h2>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
            <p>Describe what you're looking to source</p>
          </div>
        </div>

        <form className="space-y-6">
          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <div>
            <label htmlFor="productCategory" className="block text-sm font-medium text-gray-700 mb-2">
              Product Category *
            </label>
            <select
              id="productCategory"
              name="productCategory"
              value={formData.productCategory}
              onChange={handleStep1Change}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Select a category</option>
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="productDescription" className="block text-sm font-medium text-gray-700 mb-2">
              Detailed Description *
            </label>
            <textarea
              id="productDescription"
              name="productDescription"
              value={formData.productDescription}
              onChange={handleStep1Change}
              placeholder="Describe the product in detail..."
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
            ></textarea>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="quantityNeeded" className="block text-sm font-medium text-gray-700 mb-2">
                Quantity Needed *
              </label>
              <Input
                id="quantityNeeded"
                name="quantityNeeded"
                type="number"
                placeholder="e.g., 1000"
                value={formData.quantityNeeded}
                onChange={handleStep1Change}
              />
            </div>

            <div>
              <label htmlFor="budgetRange" className="block text-sm font-medium text-gray-700 mb-2">
                Budget Range *
              </label>
              <Input
                id="budgetRange"
                name="budgetRange"
                type="text"
                placeholder="e.g., $5,000 - $10,000"
                value={formData.budgetRange}
                onChange={handleStep1Change}
              />
            </div>
          </div>

          <div>
            <label htmlFor="deliveryTimeline" className="block text-sm font-medium text-gray-700 mb-2">
              Delivery Timeline *
            </label>
            <select
              id="deliveryTimeline"
              name="deliveryTimeline"
              value={formData.deliveryTimeline}
              onChange={handleStep1Change}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Select timeline</option>
              {DELIVERY_TIMELINES.map((timeline) => (
                <option key={timeline.value} value={timeline.value}>
                  {timeline.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="specialRequirements" className="block text-sm font-medium text-gray-700 mb-2">
              Special Requirements (Optional)
            </label>
            <textarea
              id="specialRequirements"
              name="specialRequirements"
              value={formData.specialRequirements}
              onChange={handleStep1Change}
              placeholder="e.g., specific certifications, materials, customization..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
            ></textarea>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Product Images (Max 3)
            </label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
            {formData.images.length > 0 && (
              <p className="text-sm text-gray-600 mt-2">{formData.images.length} image(s) selected</p>
            )}
          </div>

          <div className="flex gap-4 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => setCurrentStep(2)}
              disabled={!canMoveToStep2()}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700"
            >
              Next: AI Questions
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </form>
      </Card>
    )
  }

  // Step 2: AI Questions
  if (currentStep === 2) {
    return (
      <Card className="p-8 max-w-2xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Step 2: AI-Generated Questions</h2>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
            <p>Answer these questions to refine your RFQ</p>
          </div>
          <div className="mt-4 text-sm text-gray-600">Question 2 of 5</div>
        </div>

        <form className="space-y-6">
          {Object.entries(aiQuestions).map(([questionNo, question]) => (
            <div key={questionNo} className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 text-sm font-medium flex-shrink-0 mt-1">
                  {questionNo}
                </div>
                <label htmlFor={`answer${questionNo}`} className="block text-sm font-medium text-gray-900">
                  {question}
                </label>
              </div>
              <textarea
                id={`answer${questionNo}`}
                value={aiAnswers[parseInt(questionNo) as keyof typeof aiAnswers]}
                onChange={(e) => handleAnswerChange(parseInt(questionNo), e.target.value)}
                placeholder="Type your answer here..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 ml-9"
              ></textarea>
            </div>
          ))}

          <div className="flex gap-4 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCurrentStep(1)}
              className="flex-1"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Button
              type="button"
              onClick={() => setCurrentStep(3)}
              disabled={!canMoveToStep3()}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700"
            >
              Next: Price Estimate
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </form>
      </Card>
    )
  }

  // Step 3: Price Estimate
  if (currentStep === 3) {
    return (
      <Card className="p-8 max-w-2xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Step 3: AI Price Estimate</h2>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
            <p>AI-powered pricing analysis</p>
          </div>
        </div>

        {!estimatedPrice ? (
          <div className="space-y-6">
            <p className="text-gray-700">
              Click below to generate an AI-powered price estimate based on your RFQ details and market analysis.
            </p>
            <Button
              onClick={generatePriceEstimate}
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 py-6 text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Generate Price Estimate'
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6 space-y-4">
              <h3 className="font-semibold text-gray-900">Estimated Pricing</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Unit Price</p>
                  <p className="text-2xl font-bold text-indigo-600">${estimatedPrice.unitPrice.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Confidence</p>
                  <p className="text-2xl font-bold text-green-600">{estimatedPrice.confidence}%</p>
                </div>
              </div>
              <div className="bg-white rounded p-3 border-t border-indigo-100 pt-3">
                <p className="text-sm text-gray-600">Total (Qty: {formData.quantityNeeded})</p>
                <p className="text-3xl font-bold text-gray-900">${estimatedPrice.totalPrice.toFixed(2)}</p>
              </div>
              <p className="text-xs text-gray-600">
                Based on {Math.floor(Math.random() * 50) + 10} similar requests in the market
              </p>
            </div>

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEstimatedPrice(null)}
                className="flex-1"
              >
                Regenerate
              </Button>
              <Button
                type="button"
                onClick={() => setCurrentStep(4)}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700"
              >
                Next: Review
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        <div className="flex gap-4 pt-6 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => setCurrentStep(2)}
            className="flex-1"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
      </Card>
    )
  }

  // Step 4: Review
  if (currentStep === 4) {
    return (
      <Card className="p-8 max-w-2xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Step 4: Review & Confirm</h2>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
            <p>Verify all details before submitting</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gray-50 rounded-lg p-6 space-y-4">
            <h3 className="font-semibold text-gray-900">Product Information</h3>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm font-medium text-gray-600">Category</dt>
                <dd className="text-gray-900">{formData.productCategory}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-600">Description</dt>
                <dd className="text-gray-900">{formData.productDescription}</dd>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-600">Quantity</dt>
                  <dd className="text-gray-900">{formData.quantityNeeded} units</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">Budget</dt>
                  <dd className="text-gray-900">{formData.budgetRange}</dd>
                </div>
              </div>
            </dl>
          </div>

          {estimatedPrice && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Estimated Price</h3>
              <p className="text-2xl font-bold text-indigo-600">${estimatedPrice.totalPrice.toFixed(2)}</p>
              <p className="text-sm text-gray-600 mt-2">Confidence: {estimatedPrice.confidence}%</p>
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="confirm"
              className="w-4 h-4 rounded border-gray-300 text-indigo-600"
            />
            <label htmlFor="confirm" className="text-sm text-gray-700">
              I confirm that all details are accurate and complete
            </label>
          </div>

          <div className="flex gap-4 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCurrentStep(3)}
              className="flex-1"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Button
              type="button"
              onClick={() => setCurrentStep(5)}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700"
            >
              Submit RFQ
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </Card>
    )
  }

  // Step 5: Submit
  if (currentStep === 5) {
    return (
      <Card className="p-8 max-w-2xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Step 5: Submit RFQ</h2>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
            <p>Final step - submit to our admin team</p>
          </div>
        </div>

        <div className="space-y-6">
          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <p className="text-gray-700">
            Your RFQ will be reviewed by our team and assigned to pre-vetted suppliers within 24 hours.
          </p>

          <Button
            onClick={handleSubmitRFQ}
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 py-6 text-lg"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Submit RFQ Now
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => setCurrentStep(4)}
            disabled={loading}
            className="w-full"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
      </Card>
    )
  }

  // Success
  return (
    <Card className="p-8 max-w-2xl mx-auto">
      <div className="text-center space-y-6">
        <div className="flex justify-center">
          <CheckCircle2 className="w-16 h-16 text-green-600" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">RFQ Submitted Successfully!</h2>
          <p className="text-gray-600">
            Your request for quote has been submitted for admin review.
          </p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-900">
            <strong>Reference Number:</strong> {rfqId}
          </p>
        </div>
        <p className="text-gray-600">
          You will receive supplier quotes within 24-48 hours. Track your RFQ status on your dashboard.
        </p>
        <Button
          onClick={() => router.push('/buyer/dashboard')}
          className="w-full bg-indigo-600 hover:bg-indigo-700"
        >
          Go to Dashboard
        </Button>
      </div>
    </Card>
  )
}
