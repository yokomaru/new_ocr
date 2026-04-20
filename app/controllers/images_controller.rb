# frozen_string_literal: true

class ImagesController < ApplicationController
  def new
    @image = Image.new
  end

  def show
    @image = Image.find(params[:id])
  end

  def create
    @image = Image.new(image_params)

    if @image.save
      unless @image.image.attached?
        @image.errors.add(:image, "が添付されていません")
        render :new, status: :unprocessable_entity
        return
      end

      text = VisionOcr.detect_text(@image)

      if text.blank?
        text = "(認識できませんでした)"
      end
      @image.update!(text:)

      redirect_to @image, notice: "画像をアップロードしました。"
    else
      render :new, status: :unprocessable_entity
    end
  rescue StandardError => e
    Rails.logger.error("OCR ERROR: #{e.message}")
    Rails.logger.error(e.backtrace.join("\n"))

    @image.errors.add(:base, "OCRに失敗しました: #{e.message}")
    render :new, status: :unprocessable_entity
  end

  private

  def image_params
    params.require(:image).permit(:title, :image)
  end
end
